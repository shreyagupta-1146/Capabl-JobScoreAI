"""
POST /api/score  — submit a URL for scoring
GET  /api/score/{task_id} — poll a task (or get result from Redis)
"""
import uuid
import asyncio
from fastapi import APIRouter, Depends, BackgroundTasks
from sqlalchemy.orm import Session

from app.deps import get_db, get_current_user_optional
from app.schemas.score import ScoreRequest, ScoreTaskResponse, ScoreResultOut, QuickStatOut, SimilarRoleOut
from app.schemas.signal import SignalOut
from app.services.cache import cache_get, cache_set, score_cache_key
from app.services.resolvers.greenhouse import GreenhouseResolver
from app.services.resolvers.lever import LeverResolver
from app.services.resolvers.generic import GenericResolver
from app.services.signals.orchestrator import collect_signals
from app.services.scoring.engine import compute_score, RawSignal

router = APIRouter(prefix="/api/score", tags=["scoring"])

# In-memory task store (use Redis in production)
_tasks: dict[str, dict] = {}


def _pick_resolver(url: str):
    if GreenhouseResolver.can_handle(url):
        return GreenhouseResolver()
    if LeverResolver.can_handle(url):
        return LeverResolver()
    return GenericResolver()


async def _run_score(task_id: str, job_url: str) -> None:
    _tasks[task_id] = {"status": "processing", "progress": 10}

    try:
        resolver = _pick_resolver(job_url)
        _tasks[task_id]["progress"] = 25
        posting = await resolver.resolve(job_url)
        _tasks[task_id]["progress"] = 45

        posting_dict = posting.__dict__
        signals_raw = await collect_signals(posting_dict)
        _tasks[task_id]["progress"] = 75

        raw = [
            RawSignal(
                name=s.name,
                raw_value=s.raw_value,
                normalized=s.normalized,
                trend=s.trend,
                confidence=s.confidence,
                data_points=s.data_points,
            )
            for s in signals_raw
        ]
        output = compute_score(raw)
        _tasks[task_id]["progress"] = 95

        # Build response
        result = _output_to_response(output, posting_dict)
        cache_key = score_cache_key(posting.source, posting.source_job_id or job_url)
        await cache_set(cache_key, result.model_dump())

        _tasks[task_id].update({"status": "completed", "progress": 100, "result": result.model_dump()})

    except Exception as e:
        _tasks[task_id] = {"status": "failed", "progress": 0, "error": str(e)}


@router.post("", response_model=ScoreTaskResponse)
async def submit_score(
    req: ScoreRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    user=Depends(get_current_user_optional),
):
    task_id = str(uuid.uuid4())
    _tasks[task_id] = {"status": "pending", "progress": 0}
    background_tasks.add_task(_run_score, task_id, req.job_url)
    return ScoreTaskResponse(task_id=task_id, status="pending", progress=0)


@router.get("/{task_id}", response_model=ScoreTaskResponse)
async def get_task(task_id: str):
    task = _tasks.get(task_id)
    if not task:
        from app.core.errors import NotFoundError
        raise NotFoundError("Task not found")
    result = None
    if task.get("result"):
        result = ScoreResultOut(**task["result"])
    return ScoreTaskResponse(
        task_id=task_id,
        status=task["status"],
        progress=task.get("progress", 0),
        result=result,
    )


def _output_to_response(output, posting_dict: dict) -> ScoreResultOut:
    signals = [
        SignalOut(
            name=s.name,
            value=s.value,
            weight=s.weight,
            normalized=s.normalized,
            trend=s.trend,
            tone=s.tone,
            explanation=s.explanation,
            data_points=s.data_points,
        )
        for s in output.signals
    ]

    quick_stats = [
        QuickStatOut(icon="clock", value=f"{posting_dict.get('days_open', '?')}d", label="Days Open", sub="Since first seen", tone="warn"),
        QuickStatOut(icon="users", value=f"~{posting_dict.get('estimated_applicants', 400):,}", label="Est. Applications", sub="Estimated competition", tone="neutral"),
        QuickStatOut(icon="activity", value="Active" if posting_dict.get("team_churn_pct", 8) < 15 else "Low", label="Team Activity", sub="Based on churn signal", tone="positive" if posting_dict.get("team_churn_pct", 8) < 10 else "warn"),
        QuickStatOut(icon="user-check", value="Active" if posting_dict.get("hm_days_inactive", 5) < 7 else "Inactive", label="Hiring Manager", sub=f"Last seen {posting_dict.get('hm_days_inactive', 5)}d ago", tone="positive" if posting_dict.get("hm_days_inactive", 5) < 7 else "danger"),
        QuickStatOut(icon="timer", value=f"{posting_dict.get('historical_fill_months', 3)}mo", label="Avg Fill Rate", sub="Similar roles at company", tone="positive" if posting_dict.get("historical_fill_months", 3) < 4 else "warn"),
        QuickStatOut(icon="file-text", value=posting_dict.get("req_status", "Active").capitalize(), label="Req. Status", sub=f"Re-posted {posting_dict.get('repost_count', 0)}×", tone="positive" if posting_dict.get("repost_count", 0) == 0 else "warn"),
    ]

    return ScoreResultOut(
        score=output.score,
        band=output.band,
        verdict=output.verdict,
        summary={"redFlags": output.red_flags, "warnings": output.warnings, "positives": output.positives},
        confidence=output.confidence,
        quick_stats=quick_stats,
        signals=signals,
        red_flags=output.flag_descriptions,
        similar=[],
        data_point_count=output.data_point_count,
        source_count=output.source_count,
    )
