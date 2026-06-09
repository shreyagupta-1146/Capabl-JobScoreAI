import asyncio
from datetime import datetime, timezone
from app.services.signals.base import SignalAdapter, SignalResult


class PostingAgeAdapter(SignalAdapter):
    name = "posting_age"

    async def fetch(self, posting_data: dict) -> SignalResult:
        try:
            posted_at = posting_data.get("posted_at")
            if not posted_at:
                return self.fallback()

            if isinstance(posted_at, str):
                posted_at = datetime.fromisoformat(posted_at.replace("Z", "+00:00"))

            days = (datetime.now(timezone.utc) - posted_at).days
            # Normalize: 0 days → 1.0, 90+ days → 0.0
            normalized = max(0.0, min(1.0, 1.0 - (days / 90.0)))

            return SignalResult(
                name=self.name,
                raw_value={"days_open": days},
                normalized=normalized,
                trend="up" if days > 45 else "flat",
                confidence=1.0,
                data_points=[
                    f"First seen: {days} days ago",
                    f"Threshold for concern: 45 days",
                ],
            )
        except Exception:
            return self.fallback()
