import json
import redis.asyncio as aioredis
from app.config import get_settings

_redis: aioredis.Redis | None = None


def get_redis() -> aioredis.Redis:
    global _redis
    if _redis is None:
        settings = get_settings()
        _redis = aioredis.from_url(settings.redis_url, decode_responses=True)
    return _redis


async def cache_get(key: str) -> dict | None:
    try:
        r = get_redis()
        val = await r.get(key)
        return json.loads(val) if val else None
    except Exception:
        return None


async def cache_set(key: str, value: dict, ttl: int | None = None) -> None:
    try:
        settings = get_settings()
        r = get_redis()
        await r.set(key, json.dumps(value), ex=ttl or settings.score_cache_ttl)
    except Exception:
        pass


async def cache_delete(key: str) -> None:
    try:
        r = get_redis()
        await r.delete(key)
    except Exception:
        pass


def score_cache_key(source: str, source_job_id: str) -> str:
    return f"score:{source}:{source_job_id}"
