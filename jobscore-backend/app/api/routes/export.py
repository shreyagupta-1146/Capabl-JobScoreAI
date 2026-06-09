"""GET /api/export.csv — download analyses as CSV."""
import io
import csv
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from app.deps import get_db, get_current_user_optional
from app.models.analysis import Analysis
from app.models.job_posting import JobPosting
from app.models.score_result import ScoreResult

router = APIRouter(prefix="/api/export", tags=["export"])


@router.get(".csv")
def export_csv(
    db: Session = Depends(get_db),
    user=Depends(get_current_user_optional),
    source: str | None = Query(default=None),
    status: str | None = Query(default=None),
):
    query = (
        db.query(Analysis, JobPosting, ScoreResult)
        .join(JobPosting, Analysis.job_posting_id == JobPosting.id)
        .join(ScoreResult, Analysis.score_result_id == ScoreResult.id)
    )
    if user:
        query = query.filter(Analysis.user_id == user.id)
    if source:
        query = query.filter(JobPosting.source == source)
    if status:
        query = query.filter(Analysis.status == status)

    rows = query.all()

    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(["Job Title", "Company", "Source", "Score", "Band", "Days Open", "Red Flags", "Status", "Analyzed"])
    for a, jp, sr in rows:
        days_open = max(0, (datetime.now(timezone.utc) - jp.first_seen_at.replace(tzinfo=timezone.utc)).days) if jp.first_seen_at else 0
        writer.writerow([jp.title, jp.company, jp.source.value, sr.score, sr.band.value, days_open, sr.red_flags, a.status.value, a.created_at.isoformat()])

    buf.seek(0)
    return StreamingResponse(
        buf,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=jobscore-analyses.csv"},
    )
