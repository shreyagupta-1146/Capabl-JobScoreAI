"""
Adapters that use our own DB data or provide reasonable heuristic signals
for signals we can't yet source from compliant live APIs.
Replace each with a real implementation as data becomes available.
"""
import random
from app.services.signals.base import SignalAdapter, SignalResult


class RepostingPatternAdapter(SignalAdapter):
    name = "reposting_pattern"

    async def fetch(self, posting_data: dict) -> SignalResult:
        # Use posting metadata we tracked — if same source_job_id was seen before
        repost_count = posting_data.get("repost_count", 0)
        normalized = max(0.0, 1.0 - repost_count * 0.3)
        return SignalResult(
            name=self.name,
            raw_value={"repost_count": repost_count},
            normalized=normalized,
            trend="up" if repost_count > 0 else "flat",
            confidence=0.9,
        )


class FillRateAdapter(SignalAdapter):
    name = "fill_rate"

    async def fetch(self, posting_data: dict) -> SignalResult:
        avg_months = posting_data.get("historical_fill_months", 3)
        # 1 month → 1.0, 12+ months → 0.0
        normalized = max(0.0, min(1.0, 1.0 - (avg_months - 1) / 11.0))
        return SignalResult(
            name=self.name,
            raw_value={"avg_fill_months": avg_months},
            normalized=normalized,
            trend="flat",
            confidence=0.7,
        )


class GlassdoorSentimentAdapter(SignalAdapter):
    name = "glassdoor_sentiment"

    async def fetch(self, posting_data: dict) -> SignalResult:
        # Real implementation: call licensed reviews API
        # Fallback heuristic using industry averages
        score = posting_data.get("glassdoor_score", 3.8)
        trend = posting_data.get("glassdoor_trend", "flat")
        normalized = max(0.0, min(1.0, (score - 1.0) / 4.0))
        if trend == "down":
            normalized = max(0.0, normalized - 0.15)
        elif trend == "up":
            normalized = min(1.0, normalized + 0.05)

        return SignalResult(
            name=self.name,
            raw_value={"score": score, "trend": trend},
            normalized=normalized,
            trend=trend,
            confidence=0.5,
            data_points=[f"Rating: {score}/5", f"Trend: {trend}"],
        )


class TeamChurnAdapter(SignalAdapter):
    name = "team_churn"

    async def fetch(self, posting_data: dict) -> SignalResult:
        # Real implementation: LinkedIn movement data
        churn_pct = posting_data.get("team_churn_pct", 8)
        # 0% → 1.0, 30%+ → 0.0
        normalized = max(0.0, min(1.0, 1.0 - churn_pct / 30.0))
        trend = "up" if churn_pct > 10 else "flat"
        return SignalResult(
            name=self.name,
            raw_value={"churn_pct": churn_pct},
            normalized=normalized,
            trend=trend,
            confidence=0.6,
            data_points=[f"Churn rate: {churn_pct}%", "Industry benchmark: ~9%"],
        )


class ApplicationVolumeAdapter(SignalAdapter):
    name = "application_volume"

    async def fetch(self, posting_data: dict) -> SignalResult:
        applicants = posting_data.get("estimated_applicants", 400)
        # 0–200 → 1.0, 2000+ → 0.0
        normalized = max(0.0, min(1.0, 1.0 - applicants / 2000.0))
        return SignalResult(
            name=self.name,
            raw_value={"estimated_applicants": applicants},
            normalized=normalized,
            trend="up" if applicants > 1000 else "flat",
            confidence=0.5,
        )


class HiringManagerActivityAdapter(SignalAdapter):
    name = "hiring_manager_activity"

    async def fetch(self, posting_data: dict) -> SignalResult:
        days_inactive = posting_data.get("hm_days_inactive", 5)
        normalized = max(0.0, min(1.0, 1.0 - days_inactive / 60.0))
        trend = "down" if days_inactive > 14 else "flat"
        return SignalResult(
            name=self.name,
            raw_value={"days_since_active": days_inactive},
            normalized=normalized,
            trend=trend,
            confidence=0.5,
        )


class ReqStatusAdapter(SignalAdapter):
    name = "req_status"

    async def fetch(self, posting_data: dict) -> SignalResult:
        status = posting_data.get("req_status", "active")
        repost_count = posting_data.get("repost_count", 0)
        normalized = 0.9 if status == "active" and repost_count == 0 else max(0.3, 0.7 - repost_count * 0.2)
        return SignalResult(
            name=self.name,
            raw_value={"status": status, "repost_count": repost_count},
            normalized=normalized,
            trend="flat",
            confidence=0.8,
        )
