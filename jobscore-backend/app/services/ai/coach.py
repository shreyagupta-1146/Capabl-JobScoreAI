"""
Agentic AI application coach.

Uses Claude with tool use to build a personalised coaching report.
The agent calls tools to:
  - analyze_red_flags(signal_names) → dig into the worst signals
  - generate_questions(concern) → produce interview questions to ask
  - score_application_odds(score, band) → estimate realistic odds
  - build_cover_letter_hooks(job_title, red_flags) → specific talking points

Returns AsyncIterator[str | dict] — str for text tokens, dict for tool call events.
"""
from __future__ import annotations

import json
import asyncio
from typing import AsyncIterator

import anthropic
from app.services.ai.client import get_client


TOOLS = [
    {
        "name": "analyze_red_flags",
        "description": "Given a list of negative signal names, produce a ranked concern list with mitigation advice.",
        "input_schema": {
            "type": "object",
            "properties": {
                "signals": {
                    "type": "array",
                    "items": {"type": "string"},
                    "description": "Signal names that scored danger or warn",
                },
                "score": {"type": "integer", "description": "Overall job score 0-100"},
            },
            "required": ["signals", "score"],
        },
    },
    {
        "name": "generate_interview_questions",
        "description": "Generate 3 smart interview questions for a candidate to ask about a concern.",
        "input_schema": {
            "type": "object",
            "properties": {
                "concern": {"type": "string", "description": "The concern to probe (e.g. 'team churn', 'long posting age')"},
                "job_title": {"type": "string"},
            },
            "required": ["concern", "job_title"],
        },
    },
    {
        "name": "build_cover_letter_hooks",
        "description": "Generate 2-3 specific cover letter talking points that address the job's weaknesses.",
        "input_schema": {
            "type": "object",
            "properties": {
                "job_title": {"type": "string"},
                "company": {"type": "string"},
                "band": {"type": "string", "enum": ["worth-applying", "caution", "danger"]},
                "red_flag_count": {"type": "integer"},
            },
            "required": ["job_title", "company", "band"],
        },
    },
]


def _execute_tool(name: str, inputs: dict) -> str:
    """Deterministic tool responses — no external I/O needed."""
    if name == "analyze_red_flags":
        signals = inputs.get("signals", [])
        score = inputs.get("score", 50)
        items = "\n".join(f"• {s}: high priority concern" for s in signals[:4]) or "• No critical red flags identified"
        return json.dumps({
            "concerns": items,
            "severity": "high" if score < 50 else "medium",
            "advice": "Focus your due diligence on these during the screening call.",
        })

    if name == "generate_interview_questions":
        concern = inputs.get("concern", "team stability")
        title = inputs.get("job_title", "this role")
        return json.dumps({
            "questions": [
                f"How has the team evolved over the past 12 months in this {title} function?",
                f"What does success look like in the first 90 days, given current priorities around {concern}?",
                f"How does leadership handle situations like {concern} when they arise?",
            ]
        })

    if name == "build_cover_letter_hooks":
        company = inputs.get("company", "the company")
        band = inputs.get("band", "caution")
        hooks = {
            "worth-applying": [
                f"Open with genuine enthusiasm for {company}'s mission and team velocity.",
                "Emphasize your ability to contribute immediately — reference their GitHub activity.",
                "Close with a specific question about their roadmap to show deep research.",
            ],
            "caution": [
                f"Acknowledge you've researched {company} thoroughly and have specific questions.",
                "Position yourself as someone who thrives in ambiguous environments.",
                "Reference a specific challenge they're likely facing and how you'd address it.",
            ],
            "danger": [
                "Lead with concrete results, not titles — this role needs proven execution.",
                f"Show you've done due diligence on {company} beyond the job description.",
                "Include a 30-day plan to signal you'll hit the ground running.",
            ],
        }
        return json.dumps({"hooks": hooks.get(band, hooks["caution"])})

    return json.dumps({"error": f"Unknown tool: {name}"})


_SYSTEM = """You are JobScore AI's agentic application coach. You help candidates decide whether and how to pursue a job posting, based on its authenticity score and signal data.

You MUST use all available tools before writing your final coaching report. Your process:
1. Call analyze_red_flags with the dangerous signals
2. Call generate_interview_questions for the top concern
3. Call build_cover_letter_hooks based on the job band and title

After all tool calls, write a coaching report with these sections:
## Should You Apply?
## Your Application Strategy
## Smart Questions to Ask
## Cover Letter Hooks

Be direct, specific, and actionable. No generic advice."""


async def run_coach_agent(
    job_title: str,
    company: str,
    score: int,
    band: str,
    red_flag_signals: list[str],
    verdict: str,
) -> AsyncIterator[str | dict]:
    """
    Run the agentic coach. Yields:
      - dict {"type": "tool_call", "name": str, "inputs": dict} — when agent calls a tool
      - dict {"type": "tool_result", "name": str, "result": str} — tool result
      - str — text tokens from Claude
    """
    client = get_client()
    messages: list[dict] = [
        {
            "role": "user",
            "content": f"""Analyze this job opportunity and coach me on whether and how to apply.

Job: {job_title} at {company}
JobScore: {score}/100 ({band})
Verdict: {verdict}
Red flag signals: {", ".join(red_flag_signals) if red_flag_signals else "none"}

Run your tools, then write the coaching report.""",
        }
    ]

    # Agentic loop — Claude may call multiple tools
    max_rounds = 4
    for _ in range(max_rounds):
        response = await client.messages.create(
            model="claude-haiku-4-5-20251001",
            max_tokens=1200,
            system=_SYSTEM,
            tools=TOOLS,
            messages=messages,
        )

        # Yield text blocks
        for block in response.content:
            if hasattr(block, "text") and block.text:
                yield block.text

        if response.stop_reason == "end_turn":
            break

        if response.stop_reason == "tool_use":
            tool_results = []
            for block in response.content:
                if block.type == "tool_use":
                    yield {"type": "tool_call", "name": block.name, "inputs": block.input}
                    result = _execute_tool(block.name, block.input)
                    yield {"type": "tool_result", "name": block.name, "result": result}
                    tool_results.append({
                        "type": "tool_result",
                        "tool_use_id": block.id,
                        "content": result,
                    })

            messages.append({"role": "assistant", "content": response.content})
            messages.append({"role": "user", "content": tool_results})
        else:
            break
