"""Tests for individual signal adapters."""
import asyncio
import pytest
from app.services.signals.posting_age import PostingAgeAdapter
from app.services.signals.description_quality import DescriptionQualityAdapter
from app.services.signals.comp_drift import CompDriftAdapter
from datetime import datetime, timedelta, timezone


def run(coro):
    return asyncio.get_event_loop().run_until_complete(coro)


def test_posting_age_fresh():
    adapter = PostingAgeAdapter()
    posting = {"posted_at": datetime.now(timezone.utc).isoformat()}
    result = run(adapter.fetch(posting))
    assert result.normalized > 0.9
    assert result.raw_value["days_open"] == 0


def test_posting_age_old():
    adapter = PostingAgeAdapter()
    old = (datetime.now(timezone.utc) - timedelta(days=100)).isoformat()
    result = run(adapter.fetch({"posted_at": old}))
    assert result.normalized == 0.0


def test_posting_age_no_date():
    adapter = PostingAgeAdapter()
    result = run(adapter.fetch({}))
    assert result.confidence == 0.0  # fallback


def test_description_quality_inflated():
    adapter = DescriptionQualityAdapter()
    # Build a JD with many bullets and boilerplate
    jd = "\n".join([f"- requirement {i}" for i in range(80)])
    jd += "\nfast-paced environment self-starter rockstar ninja"
    result = run(adapter.fetch({"raw_jd": jd}))
    assert result.normalized < 0.5


def test_description_quality_clean():
    adapter = DescriptionQualityAdapter()
    jd = "\n".join([f"- requirement {i}" for i in range(20)])
    result = run(adapter.fetch({"raw_jd": jd}))
    assert result.normalized > 0.5


def test_comp_drift_above_market():
    adapter = CompDriftAdapter()
    jd = "Salary range: $200k-$250k"
    result = run(adapter.fetch({"title": "Senior Engineer", "raw_jd": jd}))
    assert result.normalized > 0.7


def test_comp_drift_below_market():
    adapter = CompDriftAdapter()
    jd = "Salary range: $80k-$95k"
    result = run(adapter.fetch({"title": "Senior Engineer", "raw_jd": jd}))
    assert result.normalized < 0.4


def test_comp_drift_no_salary():
    adapter = CompDriftAdapter()
    result = run(adapter.fetch({"title": "Engineer", "raw_jd": "Great opportunity to join our team."}))
    assert result.confidence < 0.5
