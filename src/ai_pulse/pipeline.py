from __future__ import annotations

from datetime import date
from pathlib import Path

from ai_pulse.config import Settings, load_settings
from ai_pulse.models import Briefing
from ai_pulse.researcher import fetch_news
from ai_pulse.writer import write_briefing


def _headline_from_markdown(markdown: str, fallback: str) -> str:
    for line in markdown.splitlines():
        stripped = line.strip()
        if stripped.startswith("#"):
            return stripped.lstrip("#").strip()
    return fallback


def run_pulse(settings: Settings | None = None, on: date | None = None) -> Briefing:
    settings = settings or load_settings()
    day = on or date.today()
    day_s = day.isoformat()

    items, used_fixtures = fetch_news(settings)
    markdown = write_briefing(items, settings, day_s)
    briefing = Briefing(
        headline=_headline_from_markdown(markdown, f"AI Pulse — {day_s}"),
        markdown=markdown,
        items=items,
        used_fixtures=used_fixtures,
        writer_model=settings.lm_studio_model,
    )

    settings.output_dir.mkdir(parents=True, exist_ok=True)
    out = settings.output_dir / f"briefing-{day_s}.md"
    header = (
        f"<!-- writer: {briefing.writer_model} | "
        f"fixtures: {str(used_fixtures).lower()} -->\n\n"
    )
    out.write_text(header + markdown + "\n", encoding="utf-8")
    briefing_path_note(out)
    return briefing


def briefing_path_note(path: Path) -> None:
    print(f"Wrote {path}")
