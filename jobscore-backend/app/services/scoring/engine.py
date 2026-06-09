"""
v1 Transparent weighted scoring engine.

Each signal is normalized to [0, 1], multiplied by its weight, summed,
and mapped to 0–100. Fully explainable — no hidden state.
"""
from dataclasses import dataclass
from typing import Any
from app.services.scoring.weights import SIGNAL_WEIGHTS, get_tone, get_band
from app.services.scoring.explainer import build_explanation


@dataclass
class RawSignal:
    name: str
    raw_value: Any
    normalized: float  # 0.0 (worst) → 1.0 (best)
    trend: str = "flat"
    confidence: float = 1.0
    data_points: list[str] | None = None


@dataclass
class ScoredSignal:
    name: str
    value: str
    weight: float
    normalized: float
    trend: str
    tone: str
    explanation: str
    data_points: list[str] | None = None


@dataclass
class ScoreOutput:
    score: int
    band: str
    verdict: str
    confidence: float
    red_flags: int
    warnings: int
    positives: int
    signals: list[ScoredSignal]
    flag_descriptions: list[str]
    data_point_count: int
    source_count: int


def compute_score(raw_signals: list[RawSignal]) -> ScoreOutput:
    signal_map = {s.name: s for s in raw_signals}

    weighted_sum = 0.0
    total_weight = 0.0
    available_confidence = 0.0
    max_confidence = 0.0

    scored: list[ScoredSignal] = []
    red_flags = 0
    warnings = 0
    positives = 0
    flag_descriptions: list[str] = []
    data_point_count = 0
    source_count = 0

    for signal_name, weight in SIGNAL_WEIGHTS.items():
        max_confidence += weight
        if signal_name not in signal_map:
            # Missing signal — use neutral fallback
            continue

        raw = signal_map[signal_name]
        available_confidence += weight * raw.confidence

        weighted_sum += raw.normalized * weight
        total_weight += weight

        tone = get_tone(raw.normalized)
        explanation, display_value = build_explanation(signal_name, raw)

        if tone == "danger":
            red_flags += 1
            flag_descriptions.append(explanation.split(".")[0])
        elif tone == "warn":
            warnings += 1
        else:
            positives += 1

        if raw.data_points:
            data_point_count += len(raw.data_points)

        scored.append(ScoredSignal(
            name=_display_name(signal_name),
            value=display_value,
            weight=weight,
            normalized=raw.normalized,
            trend=raw.trend,
            tone=tone,
            explanation=explanation,
            data_points=raw.data_points,
        ))

    # Score
    raw_score = (weighted_sum / total_weight) if total_weight > 0 else 0.5
    score = max(0, min(100, round(raw_score * 100)))
    band = get_band(score)

    # Confidence = share of max possible weight actually collected
    confidence = round(available_confidence / max_confidence, 2) if max_confidence > 0 else 0.0

    # Source count estimate (one per distinct signal with data)
    source_count = min(len([s for s in scored if s.normalized > 0]), 9)

    verdict = _build_verdict(score, band, red_flags, flag_descriptions)

    return ScoreOutput(
        score=score,
        band=band,
        verdict=verdict,
        confidence=confidence,
        red_flags=red_flags,
        warnings=warnings,
        positives=positives,
        signals=scored,
        flag_descriptions=flag_descriptions[:4],
        data_point_count=max(data_point_count, len(scored) * 2),
        source_count=source_count,
    )


def _display_name(key: str) -> str:
    mapping = {
        "posting_age": "Posting Age & Re-posts",
        "reposting_pattern": "Reposting Pattern",
        "fill_rate": "Fill Rate History",
        "glassdoor_sentiment": "Glassdoor Sentiment",
        "team_churn": "Eng. Team Churn",
        "github_velocity": "GitHub Velocity",
        "comp_drift": "Compensation Drift",
        "application_volume": "Application Volume",
        "hiring_manager_activity": "Hiring Manager Activity",
        "req_status": "Requisition Status",
        "description_quality": "JD Quality / Requirements",
        "verification": "Candidate Verification",
    }
    return mapping.get(key, key.replace("_", " ").title())


def _build_verdict(score: int, band: str, red_flags: int, flags: list[str]) -> str:
    if band == "worth-applying":
        return f"High confidence posting — strong team health and competitive compensation signals. Score: {score}/100."
    if band == "caution":
        return f"Moderate confidence — {red_flags} flag{'s' if red_flags != 1 else ''} detected. Review the signal breakdown before applying."
    top = flags[0] if flags else "multiple negative signals"
    return f"Low confidence posting — {red_flags} critical red flag{'s' if red_flags != 1 else ''} detected. Primary concern: {top}."
