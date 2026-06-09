from pydantic import BaseModel
from typing import Literal, Optional


class SignalOut(BaseModel):
    name: str
    value: str
    weight: float
    normalized: float
    trend: Literal["up", "down", "flat"]
    tone: Literal["positive", "warn", "danger", "neutral"]
    explanation: str
    data_points: Optional[list[str]] = None
