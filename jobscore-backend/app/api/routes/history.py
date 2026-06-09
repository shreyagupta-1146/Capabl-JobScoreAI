"""GET /api/history — paginated user analysis history."""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc, asc
from app.deps import get_db, get_current_user_optional
from app.schemas.analysis import HistoryResponse, AnalysisOut
from app.models.analysis import Analysis
from app.models.job_posting import JobPosting
from app.models.score_result import ScoreResult
from datetime import datetime, timezone

router = APIRouter(prefix="/api/history", tags=["history"])


@router.get("", response_model=HistoryResponse)
def get_history(
    q: str | None = Query(default=None),
    source: str | None = Query(default=None),
    status: str | None = Query(default=None),
    min_score: int | None = Query(default=None, ge=0, le=100),
    max_score: int | None = Query(default=None, ge=0, le=100),
    sort: str = Query(default="created_at_desc"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
    user=Depends(get_current_user_optional),
):
    query = (
        db.query(Analysis, JobPosting, ScoreResult)
        .join(JobPosting, Analysis.job_posting_id == JobPosting.id)
        .join(ScoreResult, Analysis.score_result_id == ScoreResult.id)
    )

    if user:
        query = query.filter(Analysis.user_id == user.id)

    if q:
        query = query.filter(
            (JobPosting.title.ilike(f"%{q}%")) | (JobPosting.company.ilike(f"%{q}%"))
        )
    if source:
        query = query.filter(JobPosting.source == source)
    if status:
        query = query.filter(Analysis.status == status)
    if min_score is not None:
        query = query.filter(ScoreResult.score >= min_score)
    if max_score is not None:
        query = query.filter(ScoreResult.score <= max_score)

    sort_col = {
        "created_at_desc": desc(Analysis.created_at),
        "created_at_asc": asc(Analysis.created_at),
        "score_desc": desc(ScoreResult.score),
        "score_asc": asc(ScoreResult.score),
    }.get(sort, desc(Analysis.created_at))

    total = query.count()
    rows = query.order_by(sort_col).offset((page - 1) * page_size).limit(page_size).all()

    items = [
        AnalysisOut(
            id=a.id,
            job_title=jp.title,
            company=jp.company,
            source=jp.source.value,
            score=sr.score,
            band=sr.band.value,
            days_open=max(0, (datetime.now(timezone.utc) - jp.first_seen_at.replace(tzinfo=timezone.utc)).days) if jp.first_seen_at else 0,
            red_flags=sr.red_flags,
            status=a.status.value,
            analyzed_at=a.created_at,
            url=jp.url,
        )
        for a, jp, sr in rows
    ]

    return HistoryResponse(items=items, total=total, page=page)
