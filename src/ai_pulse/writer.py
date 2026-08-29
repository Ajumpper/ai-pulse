from __future__ import annotations

import json

from openai import OpenAI

from ai_pulse.config import Settings
from ai_pulse.models import NewsItem
from ai_pulse.parse import strip_thinking

WRITER_SYSTEM = """You are the writer for AI Pulse, a sharp daily briefing on artificial intelligence.

Write in clear, confident English. No hype, no invented statistics, no filler.
Every claim must come from the news items you are given. Cite sources by name and URL.
Output Markdown only. Do not wrap the whole briefing in a code fence.
Do not include chain-of-thought or XML tags.
"""

WRITER_USER = """Turn these news items into today's AI Pulse briefing.

Structure:
1. A one-line kicker: `# AI Pulse — {date}`
2. A 2–3 sentence lede that frames the day
3. One `##` section per item: title, 1–2 tight paragraphs, then a source link
4. A short `## Watch next` list of 3 open questions

News items (JSON):
{items_json}
"""


def _client(settings: Settings) -> OpenAI:
    return OpenAI(
        api_key=settings.lm_studio_api_key or "lm-studio",
        base_url=settings.lm_studio_base_url,
        timeout=360.0,
    )


def ping_writer(settings: Settings) -> str:
    """Confirm the local server is up and return the requested model id."""
    models = _client(settings).models.list()
    ids = [m.id for m in models.data]
    if settings.lm_studio_model not in ids:
        raise RuntimeError(
            f"LM Studio is up but {settings.lm_studio_model!r} is not loaded. "
            f"Available: {ids}"
        )
    return settings.lm_studio_model


def write_briefing(items: list[NewsItem], settings: Settings, date: str) -> str:
    ping_writer(settings)
    payload = [item.model_dump(mode="json") for item in items]
    user = WRITER_USER.format(date=date, items_json=json.dumps(payload, indent=2))
    kwargs = dict(
        model=settings.lm_studio_model,
        messages=[
            {"role": "system", "content": WRITER_SYSTEM},
            {"role": "user", "content": user},
        ],
        temperature=0.4,
        max_tokens=4096,
        extra_body={"enable_thinking": False, "reasoning_effort": "low"},
    )
    try:
        completion = _client(settings).chat.completions.create(**kwargs)
    except Exception:
        kwargs.pop("extra_body", None)
        completion = _client(settings).chat.completions.create(**kwargs)
    content = completion.choices[0].message.content or ""
    markdown = strip_thinking(content)
    if not markdown.strip():
        raise RuntimeError("Writer returned empty markdown")
    return markdown
