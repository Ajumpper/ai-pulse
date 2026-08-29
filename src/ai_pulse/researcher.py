from __future__ import annotations

import json
from pathlib import Path

from openai import OpenAI

from ai_pulse.config import Settings
from ai_pulse.models import NewsItem
from ai_pulse.parse import extract_json

RESEARCH_PROMPT = """You are the researcher for AI Pulse, a daily briefing on AI, ML, and frontier labs.

Search the live web for the most important AI news from the last 48 hours.
Prefer primary sources: lab blogs, papers, product launches, funding, policy, and major model releases.

Return ONLY a JSON array of 5 to 8 items. No markdown, no commentary. Schema:
[
  {
    "title": "string",
    "url": "https://...",
    "source": "publication or lab name",
    "summary": "2-4 sentence factual summary",
    "published": "ISO date if known, else null",
    "why_it_matters": "one sentence on impact"
  }
]
"""


def load_fixture_items(path: Path) -> list[NewsItem]:
    data = json.loads(path.read_text(encoding="utf-8"))
    return [NewsItem.model_validate(row) for row in data]


def _parse_items(payload: object) -> list[NewsItem]:
    if isinstance(payload, dict) and "items" in payload:
        payload = payload["items"]
    if not isinstance(payload, list):
        raise ValueError("Researcher JSON must be a list of news items")
    return [NewsItem.model_validate(row) for row in payload]


def fetch_news(settings: Settings) -> tuple[list[NewsItem], bool]:
    """Return (items, used_fixtures). Uses Grok + web_search when XAI_API_KEY is set."""
    if not settings.has_xai_key:
        return load_fixture_items(settings.fixture_path), True

    client = OpenAI(api_key=settings.xai_api_key, base_url=settings.xai_base_url)
    response = client.responses.create(
        model=settings.xai_model,
        input=[{"role": "user", "content": RESEARCH_PROMPT}],
        tools=[{"type": "web_search"}],
    )
    text = getattr(response, "output_text", None) or str(response)
    items = _parse_items(extract_json(text))
    if not items:
        raise RuntimeError("Grok returned no news items")
    return items, False
