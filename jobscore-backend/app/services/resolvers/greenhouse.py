"""
Greenhouse has a clean public JSON API — no auth required.
URL patterns:
  https://boards.greenhouse.io/<company>/jobs/<id>
  https://api.greenhouse.io/v1/boards/<company>/jobs/<id>
"""
import re
import httpx
from app.services.resolvers.base import PostingResolver, PostingData


BOARD_RE = re.compile(r"greenhouse\.io/([^/]+)/jobs/(\d+)", re.IGNORECASE)


class GreenhouseResolver(PostingResolver):

    @staticmethod
    def can_handle(url: str) -> bool:
        return "greenhouse.io" in url.lower()

    async def resolve(self, url: str) -> PostingData:
        m = BOARD_RE.search(url)
        if not m:
            raise ValueError(f"Cannot parse Greenhouse URL: {url}")

        company_slug, job_id = m.group(1), m.group(2)

        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get(
                f"https://api.greenhouse.io/v1/boards/{company_slug}/jobs/{job_id}",
                params={"questions": "false"},
            )
            resp.raise_for_status()
            data = resp.json()

        return PostingData(
            source="Greenhouse",
            source_job_id=str(job_id),
            url=url,
            title=data.get("title", "Unknown Role"),
            company=data.get("departments", [{}])[0].get("name", company_slug.replace("-", " ").title())
                    if data.get("departments") else company_slug.replace("-", " ").title(),
            location=data.get("location", {}).get("name"),
            raw_jd=data.get("content", ""),
            posted_at=data.get("updated_at"),
        )
