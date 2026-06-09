"""NLP analysis of JD text for inflated requirements and boilerplate."""
import re
from app.services.signals.base import SignalAdapter, SignalResult

BOILERPLATE_PHRASES = [
    "fast-paced environment",
    "self-starter",
    "wear many hats",
    "hit the ground running",
    "rockstar",
    "ninja",
    "passionate",
    "team player",
    "excellent communication skills",
    "results-driven",
    "detail-oriented",
    "think outside the box",
    "dynamic environment",
    "go-getter",
    "synergy",
]


class DescriptionQualityAdapter(SignalAdapter):
    name = "description_quality"

    async def fetch(self, posting_data: dict) -> SignalResult:
        raw_jd = posting_data.get("raw_jd", "")
        if not raw_jd or len(raw_jd) < 100:
            return self.fallback()

        text_lower = raw_jd.lower()

        # Count requirements (bullet points or numbered items)
        req_patterns = re.findall(r"(?:^|\n)\s*[-•*\d]+\.?\s+\S", raw_jd)
        req_count = len(req_patterns)

        # Count boilerplate
        boilerplate_count = sum(1 for p in BOILERPLATE_PHRASES if p in text_lower)

        # Word count
        word_count = len(raw_jd.split())

        # Years of experience demanded
        years_matches = re.findall(r"(\d+)\+?\s*years?\s+(?:of\s+)?experience", text_lower)
        max_years = max((int(y) for y in years_matches), default=0)

        median_req = 28
        # Score: fewer requirements + less boilerplate → better
        req_penalty = max(0.0, (req_count - median_req) / median_req)
        boilerplate_penalty = boilerplate_count / len(BOILERPLATE_PHRASES)
        years_penalty = max(0.0, (max_years - 5) / 10) if max_years > 5 else 0.0

        normalized = max(0.0, min(1.0, 1.0 - req_penalty * 0.5 - boilerplate_penalty * 0.3 - years_penalty * 0.2))

        return SignalResult(
            name=self.name,
            raw_value={
                "requirement_count": req_count,
                "median_for_level": median_req,
                "boilerplate_phrases": boilerplate_count,
                "word_count": word_count,
                "max_years_required": max_years,
            },
            normalized=normalized,
            trend="flat",
            confidence=0.9,
            data_points=[
                f"Word count: {word_count}",
                f"Requirements listed: {req_count} (median {median_req})",
                f"Boilerplate phrases: {boilerplate_count}",
                f"Max years required: {max_years}+",
            ],
        )
