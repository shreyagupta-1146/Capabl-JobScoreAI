import httpx
from app.services.signals.base import SignalAdapter, SignalResult
from app.config import get_settings


class GitHubVelocityAdapter(SignalAdapter):
    name = "github_velocity"
    timeout = 10.0

    async def fetch(self, posting_data: dict) -> SignalResult:
        company_github = posting_data.get("company_github")
        if not company_github:
            return self.fallback()

        settings = get_settings()
        headers = {"Accept": "application/vnd.github.v3+json"}
        if settings.github_token:
            headers["Authorization"] = f"token {settings.github_token}"

        try:
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                repos_resp = await client.get(
                    f"https://api.github.com/orgs/{company_github}/repos",
                    headers=headers,
                    params={"sort": "updated", "per_page": 5},
                )
                if repos_resp.status_code != 200:
                    return self.fallback()

                repos = repos_resp.json()
                total_commits = 0
                repo_count = 0

                for repo in repos[:3]:
                    commits_resp = await client.get(
                        f"https://api.github.com/repos/{company_github}/{repo['name']}/commits",
                        headers=headers,
                        params={"per_page": 30},
                    )
                    if commits_resp.status_code == 200:
                        total_commits += len(commits_resp.json())
                        repo_count += 1

                if repo_count == 0:
                    return self.fallback()

                # Rough: commits in last ~month across top repos / estimated eng headcount
                eng_headcount = max(posting_data.get("eng_headcount", 10), 1)
                commits_per_eng_per_day = (total_commits / 30.0) / eng_headcount
                # Normalize: 4.0+ → 1.0, 0 → 0
                normalized = min(1.0, commits_per_eng_per_day / 4.0)

                return SignalResult(
                    name=self.name,
                    raw_value={"commits_per_eng_per_day": round(commits_per_eng_per_day, 2)},
                    normalized=normalized,
                    trend="flat",
                    confidence=0.8,
                    data_points=[
                        f"Public repos analyzed: {repo_count}",
                        f"Total commits sampled: {total_commits}",
                        f"Est. commits/eng/day: {commits_per_eng_per_day:.2f}",
                    ],
                )
        except Exception:
            return self.fallback()
