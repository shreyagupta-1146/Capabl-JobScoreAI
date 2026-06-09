"""
Lever has a public postings API — no auth required.
URL patterns:
  https://jobs.lever.co/<company>/<uuid>
  https://api.lever.co/v0/postings/<company>/<uuid>
"""
import re
import httpx
from app.services.resolvers.base import PostingResolver, PostingData

LEVER_RE = re.compile(
    r"(?:jobs\.lever\.co|api\.lever\.co/v0/postings)/([^/]+)/([a-f0-9-]{36})",
    re.IGNORECASE,
)


class LeverResolver(PostingResolver):

    @staticmethod
    def can_handle(url: str) -> bool:
        return "lever.co" in url.lower()

    async def resolve(self, url: str) -> PostingData:
        m = LEVER_RE.search(url)
        if not m:
            raise ValueError(f"Cannot parse Lever URL: {url}")

        company_slug, posting_id = m.group(1), m.group(2)

        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get(
                f"https://api.lever.co/v0/postings/{company_slug}/{posting_id}",
            )
            resp.raise_for_status()
            data = resp.json()

        return PostingData(
            source="Lever",
            source_job_id=posting_id,
            url=url,
            title=data.get("text", "Unknown Role"),
            company=data.get("hiringOrganization", {}).get("name", company_slug.replace("-", " ").title()),
            location=data.get("categories", {}).get("location"),
            raw_jd=data.get("descriptionBodyHtml", "") or data.get("description", ""),
            posted_at=None,
        )
