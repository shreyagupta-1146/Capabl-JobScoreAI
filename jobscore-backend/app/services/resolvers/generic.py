"""
Generic fallback resolver using JSON-LD structured data or meta tags.
Only fires for URLs that don't match a specific resolver.
"""
import httpx
from app.services.resolvers.base import PostingResolver, PostingData


class GenericResolver(PostingResolver):

    @staticmethod
    def can_handle(url: str) -> bool:
        return True  # always fallback

    async def resolve(self, url: str) -> PostingData:
        try:
            async with httpx.AsyncClient(timeout=10.0, follow_redirects=True) as client:
                resp = await client.get(url, headers={"User-Agent": "JobScoreAI/1.0 (job authenticity scorer)"})
                html = resp.text
        except Exception as e:
            raise ValueError(f"Could not fetch URL: {e}")

        title = _extract_meta(html, "og:title") or _extract_title(html) or "Unknown Role"
        company = _extract_meta(html, "og:site_name") or "Unknown Company"
        description = _extract_meta(html, "og:description") or ""

        return PostingData(
            source="Generic",
            source_job_id=None,
            url=url,
            title=title[:500],
            company=company[:300],
            raw_jd=description,
        )


def _extract_meta(html: str, prop: str) -> str | None:
    import re
    m = re.search(
        rf'<meta[^>]+(?:property|name)=["\']{re.escape(prop)}["\'][^>]+content=["\'](.*?)["\']',
        html,
        re.IGNORECASE,
    )
    if m:
        return m.group(1).strip()
    m = re.search(
        rf'<meta[^>]+content=["\'](.*?)["\'][^>]+(?:property|name)=["\']{re.escape(prop)}["\']',
        html,
        re.IGNORECASE,
    )
    return m.group(1).strip() if m else None


def _extract_title(html: str) -> str | None:
    import re
    m = re.search(r"<title[^>]*>(.*?)</title>", html, re.IGNORECASE | re.DOTALL)
    return m.group(1).strip()[:200] if m else None
