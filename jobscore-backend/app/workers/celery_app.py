from celery import Celery
from app.config import get_settings


def make_celery() -> Celery:
    settings = get_settings()
    app = Celery(
        "jobscore",
        broker=settings.redis_url,
        backend=settings.redis_url,
        include=["app.workers.tasks"],
    )
    app.conf.update(
        task_serializer="json",
        result_serializer="json",
        accept_content=["json"],
        timezone="UTC",
        enable_utc=True,
        task_track_started=True,
        result_expires=3600,
    )
    return app


celery_app = make_celery()
