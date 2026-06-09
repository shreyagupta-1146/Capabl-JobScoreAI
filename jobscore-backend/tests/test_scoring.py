"""Unit tests for the scoring engine."""
import pytest
from app.services.scoring.engine import compute_score, RawSignal
from app.services.scoring.weights import get_band


def _make_all_signals(normalized: float) -> list[RawSignal]:
    names = [
        "posting_age", "reposting_pattern", "fill_rate", "glassdoor_sentiment",
        "team_churn", "github_velocity", "comp_drift", "application_volume",
        "hiring_manager_activity", "req_status", "description_quality", "verification",
    ]
    return [RawSignal(name=n, raw_value={}, normalized=normalized) for n in names]


def test_perfect_score():
    output = compute_score(_make_all_signals(1.0))
    assert output.score == 100
    assert output.band == "worth-applying"
    assert output.red_flags == 0


def test_zero_score():
    output = compute_score(_make_all_signals(0.0))
    assert output.score == 0
    assert output.band == "danger"


def test_mid_score():
    output = compute_score(_make_all_signals(0.65))
    assert 60 <= output.score <= 70


def test_band_thresholds():
    assert get_band(80) == "worth-applying"
    assert get_band(79) == "caution"
    assert get_band(50) == "caution"
    assert get_band(49) == "danger"


def test_partial_signals():
    # Only 6 of 12 signals — confidence should be ~50%
    partial = _make_all_signals(0.8)[:6]
    output = compute_score(partial)
    assert output.confidence < 0.6
    assert output.score > 0


def test_flag_count():
    signals = _make_all_signals(0.3)  # all danger
    output = compute_score(signals)
    assert output.red_flags > 0
    assert output.positives == 0
