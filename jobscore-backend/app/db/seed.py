"""Seed demo postings for local development and demos."""
from sqlalchemy.orm import Session
from app.models.job_posting import JobPosting, JobSource
from app.models.score_result import ScoreResult, ScoreBand
from app.models.analysis import Analysis, AnalysisStatus
from app.models.base import gen_uuid
from datetime import datetime, timedelta, timezone


DEMO_DATA = [
    {
        "title": "Senior Software Engineer", "company": "Acme Corp", "source": JobSource.linkedin,
        "url": "https://linkedin.com/jobs/view/demo1", "days_ago": 46,
        "score": 38, "band": ScoreBand.danger, "red_flags": 4, "status": AnalysisStatus.scored,
    },
    {
        "title": "Backend Engineer, Payments", "company": "Linear", "source": JobSource.greenhouse,
        "url": "https://boards.greenhouse.io/linear/jobs/demo2", "days_ago": 8,
        "score": 91, "band": ScoreBand.worth_applying, "red_flags": 0, "status": AnalysisStatus.saved,
    },
    {
        "title": "Software Engineer III", "company": "Figma", "source": JobSource.greenhouse,
        "url": "https://boards.greenhouse.io/figma/jobs/demo3", "days_ago": 22,
        "score": 74, "band": ScoreBand.caution, "red_flags": 2, "status": AnalysisStatus.applied,
    },
    {
        "title": "Sr. SWE — Infrastructure", "company": "Vercel", "source": JobSource.greenhouse,
        "url": "https://boards.greenhouse.io/vercel/jobs/demo4", "days_ago": 12,
        "score": 88, "band": ScoreBand.worth_applying, "red_flags": 0, "status": AnalysisStatus.interviewing,
    },
    {
        "title": "Staff Engineer, Core Platform", "company": "Stripe", "source": JobSource.greenhouse,
        "url": "https://boards.greenhouse.io/stripe/jobs/demo5", "days_ago": 15,
        "score": 89, "band": ScoreBand.worth_applying, "red_flags": 0, "status": AnalysisStatus.saved,
    },
]


def seed(db: Session) -> None:
    for row in DEMO_DATA:
        jp_id = gen_uuid()
        sr_id = gen_uuid()
        a_id = gen_uuid()
        now = datetime.now(timezone.utc)
        posted = now - timedelta(days=row["days_ago"])

        jp = JobPosting(id=jp_id, source=row["source"], url=row["url"],
                        title=row["title"], company=row["company"],
                        first_seen_at=posted, last_seen_at=now)
        db.add(jp)

        sr = ScoreResult(id=sr_id, job_posting_id=jp_id, score=row["score"],
                         band=row["band"], red_flags=row["red_flags"],
                         confidence=0.85, recommendation="Seeded demo data.")
        db.add(sr)

        a = Analysis(id=a_id, job_posting_id=jp_id, score_result_id=sr_id,
                     status=row["status"])
        db.add(a)

    db.commit()
    print(f"Seeded {len(DEMO_DATA)} demo postings.")
