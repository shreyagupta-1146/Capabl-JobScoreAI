"""Signal weights and band thresholds. Tune these without touching engine logic."""

SIGNAL_WEIGHTS: dict[str, float] = {
    "posting_age": 0.10,
    "reposting_pattern": 0.10,
    "fill_rate": 0.10,
    "glassdoor_sentiment": 0.10,
    "team_churn": 0.12,
    "github_velocity": 0.06,
    "comp_drift": 0.10,
    "application_volume": 0.06,
    "hiring_manager_activity": 0.08,
    "req_status": 0.06,
    "description_quality": 0.08,
    "verification": 0.04,
}

# Normalized score thresholds → tone
SIGNAL_TONES: list[tuple[float, str]] = [
    (0.65, "positive"),
    (0.40, "warn"),
    (0.0, "danger"),
]

BAND_THRESHOLDS = {
    "worth-applying": 80,
    "caution": 50,
    "danger": 0,
}

assert abs(sum(SIGNAL_WEIGHTS.values()) - 1.0) < 1e-6, "Weights must sum to 1.0"


def get_tone(normalized: float) -> str:
    for threshold, tone in SIGNAL_TONES:
        if normalized >= threshold:
            return tone
    return "danger"


def get_band(score: int) -> str:
    if score >= BAND_THRESHOLDS["worth-applying"]:
        return "worth-applying"
    if score >= BAND_THRESHOLDS["caution"]:
        return "caution"
    return "danger"
