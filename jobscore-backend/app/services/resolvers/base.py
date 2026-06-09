from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Optional


@dataclass
class PostingData:
    """Normalized posting extracted by a resolver."""
    source: str
    source_job_id: Optional[str]
    url: str
    title: str
    company: str
    company_domain: Optional[str] = None
    company_github: Optional[str] = None
    location: Optional[str] = None
    raw_jd: Optional[str] = None
    posted_at: Optional[str] = None
    # Enrichment hints
    repost_count: int = 0
    historical_fill_months: int = 3
    glassdoor_score: float = 3.8
    glassdoor_trend: str = "flat"
    team_churn_pct: int = 8
    estimated_applicants: int = 400
    hm_days_inactive: int = 5
    req_status: str = "active"
    eng_headcount: int = 20


class PostingResolver(ABC):
    @abstractmethod
    async def resolve(self, url: str) -> PostingData:
        ...

    @staticmethod
    def can_handle(url: str) -> bool:
        return False
