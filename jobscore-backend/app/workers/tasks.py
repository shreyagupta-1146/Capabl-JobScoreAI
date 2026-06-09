"""Celery tasks for async scoring and signal refresh."""
import asyncio
from app.workers.celery_app import celery_app


@celery_app.task(bind=True, name="score_job")
def score_job_task(self, job_url: str, task_id: str) -> dict:
    """Run scoring pipeline for a job URL. Returns serialized ScoreResultOut."""
    async def _run():
        from app.services.resolvers.greenhouse import GreenhouseResolver
        from app.services.resolvers.lever import LeverResolver
        from app.services.resolvers.generic import GenericResolver
        from app.services.signals.orchestrator import collect_signals
        from app.services.scoring.engine import compute_score, RawSignal

        self.update_state(state="PROGRESS", meta={"progress": 20})

        if GreenhouseResolver.can_handle(job_url):
            resolver = GreenhouseResolver()
        elif LeverResolver.can_handle(job_url):
            resolver = LeverResolver()
        else:
            resolver = GenericResolver()

        posting = await resolver.resolve(job_url)
        self.update_state(state="PROGRESS", meta={"progress": 50})

        signals_raw = await collect_signals(posting.__dict__)
        self.update_state(state="PROGRESS", meta={"progress": 80})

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
        return {"score": output.score, "band": output.band, "task_id": task_id}

    return asyncio.run(_run())
