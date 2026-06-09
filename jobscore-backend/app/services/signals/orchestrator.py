"""
Concurrent fan-out across all signal adapters.
Returns partial results if some adapters time out — confidence reflects coverage.
"""
import asyncio
from app.services.signals.base import SignalAdapter, SignalResult
from app.services.signals.posting_age import PostingAgeAdapter
from app.services.signals.description_quality import DescriptionQualityAdapter
from app.services.signals.github_velocity import GitHubVelocityAdapter
from app.services.signals.comp_drift import CompDriftAdapter
from app.services.signals.verification import VerificationAdapter
from app.services.signals.synthetic import (
    RepostingPatternAdapter,
    FillRateAdapter,
    GlassdoorSentimentAdapter,
    TeamChurnAdapter,
    ApplicationVolumeAdapter,
    HiringManagerActivityAdapter,
    ReqStatusAdapter,
)

ALL_ADAPTERS: list[SignalAdapter] = [
    PostingAgeAdapter(),
    RepostingPatternAdapter(),
    FillRateAdapter(),
    GlassdoorSentimentAdapter(),
    TeamChurnAdapter(),
    GitHubVelocityAdapter(),
    CompDriftAdapter(),
    ApplicationVolumeAdapter(),
    HiringManagerActivityAdapter(),
    ReqStatusAdapter(),
    DescriptionQualityAdapter(),
    VerificationAdapter(),
]


async def collect_signals(posting_data: dict) -> list[SignalResult]:
    """Run all adapters concurrently with per-adapter timeouts."""

    async def run_adapter(adapter: SignalAdapter) -> SignalResult:
        try:
            return await asyncio.wait_for(adapter.fetch(posting_data), timeout=adapter.timeout)
        except (asyncio.TimeoutError, Exception):
            return adapter.fallback()

    tasks = [run_adapter(adapter) for adapter in ALL_ADAPTERS]
    results = await asyncio.gather(*tasks, return_exceptions=False)
    return list(results)
