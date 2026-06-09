"""Maps raw signal values to human-readable explanations and display strings."""
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from app.services.scoring.engine import RawSignal


def build_explanation(signal_name: str, raw: "RawSignal") -> tuple[str, str]:
    """Returns (explanation_text, display_value_string)."""
    v = raw.raw_value or {}
    n = raw.normalized

    handlers = {
        "posting_age": _posting_age,
        "reposting_pattern": _reposting_pattern,
        "fill_rate": _fill_rate,
        "glassdoor_sentiment": _glassdoor,
        "team_churn": _team_churn,
        "github_velocity": _github_velocity,
        "comp_drift": _comp_drift,
        "application_volume": _app_volume,
        "hiring_manager_activity": _hm_activity,
        "req_status": _req_status,
        "description_quality": _jd_quality,
        "verification": _verification,
    }

    handler = handlers.get(signal_name)
    if handler:
        return handler(v, n)
    return f"Signal normalized score: {n:.2f}", str(v)


def _posting_age(v: dict, n: float) -> tuple[str, str]:
    days = v.get("days_open", 0)
    display = f"{days}d open"
    if days > 60:
        return f"Posting has been live for {days} days — a strong ghost-job signal. Most legitimate roles fill in under 45 days.", display
    if days > 30:
        return f"Posting is {days} days old — slightly above the median. Worth monitoring.", display
    return f"Fresh posting at {days} days — well within normal fill timelines.", display


def _reposting_pattern(v: dict, n: float) -> tuple[str, str]:
    reposts = v.get("repost_count", 0)
    display = f"{reposts} re-post{'s' if reposts != 1 else ''}"
    if reposts >= 3:
        return f"This posting has been re-published {reposts} times — indicates the role is never filled or perpetually open.", display
    if reposts == 1:
        return f"One re-post detected — minor flag, could be a platform refresh.", display
    return "No re-post history detected — first-time listing.", display


def _fill_rate(v: dict, n: float) -> tuple[str, str]:
    months = v.get("avg_fill_months", 0)
    display = f"{months}mo avg fill"
    if months > 12:
        return f"Historical average fill time for similar roles at this company is {months} months — suggests the role may never close.", display
    if months > 4:
        return f"Average fill time of {months} months — slightly above market. Manageable.", display
    return f"Average fill time {months} months — fast decision cycle, positive signal.", display


def _glassdoor(v: dict, n: float) -> tuple[str, str]:
    score = v.get("score", 0.0)
    trend = v.get("trend", "flat")
    display = f"{score:.1f} / 5"
    trend_text = {"down": "falling", "up": "rising", "flat": "stable"}.get(trend, "stable")
    if score < 3.0:
        return f"Glassdoor rating of {score:.1f}/5 and {trend_text} — below the threshold associated with high attrition.", display
    if score < 3.8:
        return f"Review score {score:.1f}/5 ({trend_text}) — below average. Review recent comments carefully.", display
    return f"Strong review score {score:.1f}/5 and {trend_text} — healthy employee sentiment.", display


def _team_churn(v: dict, n: float) -> tuple[str, str]:
    pct = v.get("churn_pct", 0)
    display = f"{pct}%"
    if pct > 20:
        return f"Engineering team churn at {pct}% over 6 months — {pct / 9:.1f}× the industry benchmark of ~9%.", display
    if pct > 10:
        return f"Team churn at {pct}% — slightly elevated. Review team stability signals.", display
    return f"Team churn at {pct}% — below the industry benchmark. Stable team.", display


def _github_velocity(v: dict, n: float) -> tuple[str, str]:
    commits = v.get("commits_per_eng_per_day", 0.0)
    display = f"{commits:.1f} commits/eng/day"
    if commits < 1.5:
        return f"Commit velocity of {commits:.1f}/eng/day is below the median for teams of this size — low activity signal.", display
    if commits < 3.0:
        return f"Commit velocity of {commits:.1f}/eng/day — moderate, in line with industry median.", display
    return f"High commit velocity of {commits:.1f}/eng/day — active, engaged engineering team.", display


def _comp_drift(v: dict, n: float) -> tuple[str, str]:
    drift_pct = v.get("drift_pct", 0)
    market_median = v.get("market_median", 0)
    display = f"{'+' if drift_pct >= 0 else ''}{drift_pct}% vs market"
    if drift_pct < -10:
        return f"Posted salary is {abs(drift_pct)}% below market median (${market_median:,}K) — likely to cause offer-stage drop-offs.", display
    if drift_pct < 0:
        return f"Compensation is {abs(drift_pct)}% below market median — slight undermarket offer.", display
    return f"Compensation is {drift_pct}% above market median — competitive offer.", display


def _app_volume(v: dict, n: float) -> tuple[str, str]:
    count = v.get("estimated_applicants", 0)
    display = f"~{count:,} applicants"
    if count > 1500:
        return f"Estimated {count:,} applicants — very high competition reduces effective ROI of applying.", display
    if count > 500:
        return f"Estimated {count:,} applicants — moderate competition. A tailored application still stands out.", display
    return f"Estimated {count:,} applicants — healthy, manageable competition.", display


def _hm_activity(v: dict, n: float) -> tuple[str, str]:
    days_inactive = v.get("days_since_active", 0)
    display = "Active" if days_inactive < 7 else f"Inactive {days_inactive}d"
    if days_inactive > 21:
        return f"Hiring manager has not been active on professional networks in {days_inactive} days — unusual for an active search.", display
    if days_inactive > 7:
        return f"Hiring manager was last active {days_inactive} days ago — slightly delayed. Monitor for response.", display
    return f"Hiring manager active within the past {days_inactive} days — engaged search.", display


def _req_status(v: dict, n: float) -> tuple[str, str]:
    status = v.get("status", "unknown")
    reposts = v.get("repost_count", 0)
    display = status.capitalize()
    if reposts >= 2:
        return f"Requisition is active but has been re-posted {reposts} times — perpetual posting risk.", display
    if status == "active":
        return "Requisition is active with no re-post history — legitimate open role.", display
    return f"Requisition status: {status}.", display


def _jd_quality(v: dict, n: float) -> tuple[str, str]:
    req_count = v.get("requirement_count", 0)
    median = v.get("median_for_level", 28)
    boilerplate = v.get("boilerplate_phrases", 0)
    display = f"{req_count} req." if req_count else "Analyzed"
    if req_count > median * 2:
        return f"JD contains {req_count} listed requirements — {req_count / median:.1f}× the median for similar roles. High boilerplate density ({boilerplate} phrases).", display
    if req_count > median * 1.3:
        return f"Requirements are somewhat inflated ({req_count} vs {median} median) — adjust expectations accordingly.", display
    return f"JD requirements are clear and proportionate ({req_count} vs {median} median for this level).", display


def _verification(v: dict, n: float) -> tuple[str, str]:
    verified = v.get("company_verified", False)
    recruiter_verified = v.get("recruiter_verified", False)
    if verified and recruiter_verified:
        return "Company registration and recruiter identity verified — this is a real posting.", "Verified"
    if verified:
        return "Company verified; recruiter identity could not be confirmed independently.", "Partial"
    return "Company or recruiter could not be verified — apply with caution.", "Unverified"
