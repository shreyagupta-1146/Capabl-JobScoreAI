"""
AI endpoints — streaming résumé match and agentic coach.

POST /api/ai/resume-match  — stream résumé ↔ JD analysis (SSE)
POST /api/ai/coach         — stream agentic coaching report (SSE)
"""
import json
from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from fastapi.responses import StreamingResponse

from app.services.upload.parser import extract_text
from app.services.ai.resume_matcher import match_resume
from app.services.ai.coach import run_coach_agent

router = APIRouter(prefix="/api/ai", tags=["ai"])


async def _sse(generator) -> str:
    """Wrap an async generator as Server-Sent Events."""
    async def stream():
        async for chunk in generator:
            if isinstance(chunk, str):
                # Text token — stream directly
                data = json.dumps({"type": "text", "content": chunk})
                yield f"data: {data}\n\n"
            elif isinstance(chunk, dict):
                # Tool event
                data = json.dumps(chunk)
                yield f"data: {data}\n\n"
        yield "data: [DONE]\n\n"
    return stream


@router.post("/resume-match")
async def resume_match(
    resume: UploadFile = File(...),
    job_description: str = Form(...),
    job_title: str = Form(default="this role"),
    company: str = Form(default="this company"),
    score: int = Form(default=70),
):
    """
    Stream a RAG-powered résumé analysis.
    Accepts multipart/form-data with a PDF/DOCX/TXT résumé file.
    """
    if resume.size and resume.size > 10 * 1024 * 1024:
        raise HTTPException(400, "File must be under 10 MB")

    contents = await resume.read()
    try:
        resume_text = extract_text(contents, resume.filename or "resume.pdf")
    except Exception as e:
        raise HTTPException(422, f"Could not parse résumé: {e}")

    if not resume_text.strip():
        raise HTTPException(422, "No text found in uploaded file")

    gen = match_resume(
        resume_text=resume_text,
        job_description=job_description,
        job_title=job_title,
        job_company=company,
        score=score,
    )
    stream_fn = await _sse(gen)
    return StreamingResponse(
        stream_fn(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )


@router.post("/coach")
async def coach(
    job_title: str = Form(...),
    company: str = Form(...),
    score: int = Form(...),
    band: str = Form(...),
    red_flag_signals: str = Form(default=""),
    verdict: str = Form(default=""),
):
    """
    Stream an agentic coaching report with tool-use reasoning steps.
    """
    signals = [s.strip() for s in red_flag_signals.split(",") if s.strip()]

    gen = run_coach_agent(
        job_title=job_title,
        company=company,
        score=score,
        band=band,
        red_flag_signals=signals,
        verdict=verdict,
    )
    stream_fn = await _sse(gen)
    return StreamingResponse(
        stream_fn(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )
