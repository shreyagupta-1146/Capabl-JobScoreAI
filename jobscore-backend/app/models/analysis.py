from sqlalchemy import Column, String, DateTime, ForeignKey, Enum as SAEnum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.models.base import Base, gen_uuid


class AnalysisStatus(str, enum.Enum):
    scored = "scored"
    saved = "saved"
    applied = "applied"
    interviewing = "interviewing"
    skipped = "skipped"


class Analysis(Base):
    __tablename__ = "analyses"

    id = Column(String, primary_key=True, default=gen_uuid)
    user_id = Column(String, ForeignKey("users.id"), nullable=True, index=True)
    job_posting_id = Column(String, ForeignKey("job_postings.id"), nullable=False, index=True)
    score_result_id = Column(String, ForeignKey("score_results.id"), nullable=False)
    status = Column(SAEnum(AnalysisStatus), default=AnalysisStatus.scored)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    job_posting = relationship("JobPosting", back_populates="analyses")
    score_result = relationship("ScoreResult", back_populates="analyses")
    user = relationship("User", back_populates="analyses")
