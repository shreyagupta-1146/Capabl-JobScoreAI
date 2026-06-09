from sqlalchemy import Column, String, Float, DateTime, ForeignKey, JSON, Enum as SAEnum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.models.base import Base, gen_uuid


class SignalTrend(str, enum.Enum):
    up = "up"
    down = "down"
    flat = "flat"


class SignalRecord(Base):
    __tablename__ = "signal_records"

    id = Column(String, primary_key=True, default=gen_uuid)
    job_posting_id = Column(String, ForeignKey("job_postings.id"), nullable=False, index=True)
    name = Column(String(200), nullable=False)
    raw_value = Column(JSON, nullable=True)
    normalized = Column(Float, nullable=False, default=0.5)
    weight = Column(Float, nullable=False, default=0.0)
    trend = Column(SAEnum(SignalTrend), default=SignalTrend.flat)
    confidence = Column(Float, default=1.0)
    collected_at = Column(DateTime(timezone=True), server_default=func.now())

    job_posting = relationship("JobPosting", back_populates="signal_records")
