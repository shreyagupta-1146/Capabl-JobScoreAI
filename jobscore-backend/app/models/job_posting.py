from sqlalchemy import Column, String, Text, DateTime, Enum as SAEnum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.models.base import Base, gen_uuid


class JobSource(str, enum.Enum):
    linkedin = "LinkedIn"
    indeed = "Indeed"
    greenhouse = "Greenhouse"
    lever = "Lever"
    generic = "Generic"


class JobPosting(Base):
    __tablename__ = "job_postings"

    id = Column(String, primary_key=True, default=gen_uuid)
    source = Column(SAEnum(JobSource), nullable=False, default=JobSource.generic)
    source_job_id = Column(String, nullable=True, index=True)
    url = Column(Text, nullable=False)
    title = Column(String(500), nullable=False)
    company = Column(String(300), nullable=False)
    location = Column(String(300), nullable=True)
    posted_at = Column(DateTime(timezone=True), nullable=True)
    first_seen_at = Column(DateTime(timezone=True), server_default=func.now())
    last_seen_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    raw_jd = Column(Text, nullable=True)

    score_results = relationship("ScoreResult", back_populates="job_posting", cascade="all, delete-orphan")
    signal_records = relationship("SignalRecord", back_populates="job_posting", cascade="all, delete-orphan")
    analyses = relationship("Analysis", back_populates="job_posting", cascade="all, delete-orphan")
