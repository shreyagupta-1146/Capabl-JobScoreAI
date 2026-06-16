"""
RAG-powered résumé ↔ job-description matching.

Pipeline:
  1. Chunk both JD and résumé text.
  2. Embed all chunks (local sentence-transformers).
  3. Retrieve top-k JD chunks relevant to each résumé section.
  4. Feed retrieved context + résumé excerpt to Claude for skill-gap analysis.
  5. Stream the response back to the caller.

Returns an AsyncIterator[str] of text delta tokens.
"""
from __future__ import annotations

import asyncio
from typing import AsyncIterator

from app.services.ai.client import get_client
from app.services.ai.rag import chunk_text, retrieve


_SYSTEM_PROMPT = """You are JobScore AI's résumé analysis engine. Your task is to analyze how well a candidate's résumé matches a specific job description, using retrieved evidence from both documents.

Always respond in this exact structure:

## Match Score: [X]/100

## Skill Alignment
For each key requirement, write one line:
✓ [Skill] — [status: Strong match / Partial / Gap]  Reason: [brief evidence]

## Gap Analysis
List the top 3 gaps the candidate should address before applying.

## Application Strategy
2-3 concrete sentences on how to position their experience for this specific role.

Be specific, evidence-based, and direct. Do not pad with generic advice."""


async def match_resume(
    resume_text: str,
    job_description: str,
    job_title: str = "this role",
    job_company: str = "this company",
    score: int = 70,
) -> AsyncIterator[str]:
    """Stream a résumé analysis against a job description using RAG + Claude."""
    client = get_client()

    # RAG retrieval — find JD sections most relevant to résumé content
    jd_chunks = chunk_text(job_description, max_words=80)
    resume_sections = chunk_text(resume_text, max_words=100)

    # Build grounded context: top JD passages that match résumé sections
    retrieved_evidence: list[str] = []
    for section in resume_sections[:6]:
        hits = retrieve(section, jd_chunks, top_k=2)
        for chunk, score_val in hits:
            if score_val > 0.35 and chunk not in retrieved_evidence:
                retrieved_evidence.append(chunk)

    context_block = "\n---\n".join(retrieved_evidence[:8]) if retrieved_evidence else job_description[:1500]

    user_message = f"""Job: {job_title} at {job_company} (JobScore: {score}/100)

RETRIEVED JOB DESCRIPTION CONTEXT (RAG):
{context_block}

CANDIDATE RÉSUMÉ:
{resume_text[:3000]}

Analyze the match and produce the structured report."""

    stream = await client.messages.stream(
        model="claude-haiku-4-5-20251001",
        max_tokens=800,
        system=_SYSTEM_PROMPT,
        messages=[{"role": "user", "content": user_message}],
    )

    async with stream as s:
        async for delta in s.text_stream:
            yield delta
