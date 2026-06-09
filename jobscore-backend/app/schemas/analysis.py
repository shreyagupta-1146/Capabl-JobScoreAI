from pydantic import BaseModel
from typing import Literal, Optional
from datetime import datetime


class AnalysisOut(BaseModel):
    id: str
    job_title: str
    company: str
    source: str
    score: int
    band: Literal["worth-applying", "caution", "danger"]
    days_open: int
    red_flags: int
    status: Literal["scored", "saved", "applied", "interviewing", "skipped"]
    analyzed_at: datetime
    url: str

    class Config:
        from_attributes = True


class HistoryResponse(BaseModel):
    items: list[AnalysisOut]
    total: int
    page: int


class UpdateStatusRequest(BaseModel):
    status: Literal["scored", "saved", "applied", "interviewing", "skipped"]
