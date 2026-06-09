"""
Compensation drift signal.
Uses a simple heuristic market-rate lookup based on title keywords.
Replace with a licensed comp API (Levels.fyi, Radford, etc.) for production.
"""
import re
from app.services.signals.base import SignalAdapter, SignalResult

# Rough median comp bands (USD thousands) by role keyword
COMP_BANDS: dict[str, int] = {
    "staff": 210,
    "principal": 230,
    "senior": 175,
    "lead": 190,
    "engineer": 145,
    "developer": 130,
    "manager": 160,
    "director": 220,
    "analyst": 110,
    "scientist": 150,
    "designer": 125,
}


def _estimate_market_median(title: str) -> int:
    title_lower = title.lower()
    for keyword, band in COMP_BANDS.items():
        if keyword in title_lower:
            return band
    return 145  # default


def _parse_salary_from_jd(jd: str) -> tuple[int | None, int | None]:
    """Extract min/max salary from JD text (best-effort)."""
    patterns = [
        r"\$(\d{2,3})k?\s*[-–—to]+\s*\$(\d{2,3})k?",
        r"(\d{2,3}),000\s*[-–—to]+\s*(\d{2,3}),000",
    ]
    for pat in patterns:
        m = re.search(pat, jd, re.IGNORECASE)
        if m:
            lo, hi = int(m.group(1)), int(m.group(2))
            # If values look like thousands (e.g. 120-150), convert
            if lo < 500:
                lo *= 1000
                hi *= 1000
            return lo // 1000, hi // 1000
    return None, None


class CompDriftAdapter(SignalAdapter):
    name = "comp_drift"

    async def fetch(self, posting_data: dict) -> SignalResult:
        title = posting_data.get("title", "")
        jd = posting_data.get("raw_jd", "")
        market_median = _estimate_market_median(title)

        lo, hi = _parse_salary_from_jd(jd)
        if lo is None or hi is None:
            # No salary in JD — mild negative signal
            return SignalResult(
                name=self.name,
                raw_value={"market_median": market_median, "drift_pct": -5},
                normalized=0.45,
                trend="flat",
                confidence=0.4,
                data_points=["No salary range found in JD", f"Market median estimate: ${market_median}K"],
            )

        midpoint = (lo + hi) / 2
        drift_pct = round(((midpoint - market_median) / market_median) * 100)

        # Normalize: +20% → 1.0, -20% → 0.0
        normalized = max(0.0, min(1.0, (drift_pct + 20) / 40.0))
        trend = "up" if drift_pct > 0 else ("down" if drift_pct < -5 else "flat")

        return SignalResult(
            name=self.name,
            raw_value={"market_median": market_median, "posted_lo": lo, "posted_hi": hi, "drift_pct": drift_pct},
            normalized=normalized,
            trend=trend,
            confidence=0.75,
            data_points=[
                f"Market median: ${market_median}K",
                f"Posted range: ${lo}K–${hi}K",
                f"Drift: {'+' if drift_pct >= 0 else ''}{drift_pct}%",
            ],
        )
