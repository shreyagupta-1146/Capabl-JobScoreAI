"""Lightweight company + recruiter verification signal."""
import httpx
from app.services.signals.base import SignalAdapter, SignalResult


class VerificationAdapter(SignalAdapter):
    name = "verification"
    timeout = 6.0

    async def fetch(self, posting_data: dict) -> SignalResult:
        company_domain = posting_data.get("company_domain", "")
        source = posting_data.get("source", "")

        # Greenhouse and Lever jobs are inherently linked to real registered companies
        if source in ("Greenhouse", "Lever"):
            return SignalResult(
                name=self.name,
                raw_value={"company_verified": True, "recruiter_verified": True},
                normalized=1.0,
                trend="flat",
                confidence=0.95,
            )

        if not company_domain:
            return self.fallback()

        try:
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                resp = await client.head(f"https://{company_domain}", follow_redirects=True)
                company_verified = resp.status_code < 400
        except Exception:
            company_verified = False

        normalized = 0.9 if company_verified else 0.2
        return SignalResult(
            name=self.name,
            raw_value={"company_verified": company_verified, "recruiter_verified": False},
            normalized=normalized,
            trend="flat",
            confidence=0.7,
        )
