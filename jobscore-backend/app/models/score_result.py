from sqlalchemy import Column, String, Integer, Float, Text, DateTime, ForeignKey, Enum as SAEnum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.models.base import Base, gen_uuid


class ScoreBand(str, enum.Enum):
    worth_applying = "worth-applying"
    caution = "caution"
    danger = "danger"


class ScoreResult(Base):
    __tablename__ = "score_results"

    id = Column(String, primary_key=True, default=gen_uuid)
    job_posting_id = Column(String, ForeignKey("job_postings.id"), nullable=False, index=True)
    score = Column(Integer, nullable=False)
    band = Column(SAEnum(ScoreBand), nullable=False)
    red_flags = Column(Integer, default=0)
    warnings = Column(Integer, default=0)
    positives = Column(Integer, default=0)
    confidence = Column(Float, nullable=False, default=0.0)
    recommendation = Column(Text, nullable=True)
    model_version = Column(String(50), default="v1")
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    job_posting = relationship("JobPosting", back_populates="score_results")
    analyses = relationship("Analysis", back_populates="score_result")
