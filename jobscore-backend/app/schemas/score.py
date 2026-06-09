from pydantic import BaseModel, HttpUrl, field_validator
from typing import Literal, Optional
from app.schemas.signal import SignalOut


class QuickStatOut(BaseModel):
    icon: str
    value: str
    label: str
    sub: str
    tone: Literal["positive", "warn", "danger", "neutral"]


class SimilarRoleOut(BaseModel):
    id: str
    title: str
    company: str
    source: str
    score: int
    band: Literal["worth-applying", "caution", "danger"]
    status: str
    url: str


class ScoreResultOut(BaseModel):
    score: int
    band: Literal["worth-applying", "caution", "danger"]
    verdict: str
    summary: dict  # {redFlags, warnings, positives}
    confidence: float
    quick_stats: list[QuickStatOut]
    signals: list[SignalOut]
    red_flags: list[str]
    similar: list[SimilarRoleOut]
    data_point_count: int
    source_count: int


class ScoreRequest(BaseModel):
    job_url: str

    @field_validator("job_url")
    @classmethod
    def validate_url(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("job_url cannot be empty")
        if not (v.startswith("http://") or v.startswith("https://")):
            v = "https://" + v
        return v


class ScoreTaskResponse(BaseModel):
    task_id: Optional[str] = None
    status: Optional[Literal["pending", "processing", "completed", "failed"]] = None
    progress: Optional[int] = None
    result: Optional[ScoreResultOut] = None
