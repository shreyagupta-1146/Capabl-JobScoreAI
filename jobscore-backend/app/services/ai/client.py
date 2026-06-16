"""
Shared Anthropic client. Reads ANTHROPIC_API_KEY from environment.
"""
import os
import anthropic

_client: anthropic.AsyncAnthropic | None = None


def get_client() -> anthropic.AsyncAnthropic:
    global _client
    if _client is None:
        api_key = os.environ.get("ANTHROPIC_API_KEY")
        if not api_key:
            raise RuntimeError("ANTHROPIC_API_KEY not set in environment")
        _client = anthropic.AsyncAnthropic(api_key=api_key)
    return _client
