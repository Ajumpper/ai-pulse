from __future__ import annotations

from datetime import date

import pytest

from ai_pulse.config import load_settings
from ai_pulse.pipeline import run_pulse
from ai_pulse.researcher import load_fixture_items
from ai_pulse.writer import ping_writer, write_briefing


@pytest.mark.live_writer
def test_lm_studio_serves_configured_model():
    settings = load_settings()
    assert ping_writer(settings) == "qwen/qwen3.8-27b"


@pytest.mark.live_writer
def test_writer_drafts_briefing_from_fixtures():
    settings = load_settings()
    items = load_fixture_items(settings.fixture_path)
    markdown = write_briefing(items[:2], settings, date.today().isoformat())
    assert "AI Pulse" in markdown or "#" in markdown
    assert len(markdown) > 200
    joined = markdown.lower()
    assert "qwen" in joined or "lm studio" in joined or "xai" in joined or "grok" in joined


@pytest.mark.live_writer
def test_pipeline_uses_fixtures_without_xai_key(monkeypatch):
    settings = load_settings()
    monkeypatch.setattr(settings, "xai_api_key", "")
    briefing = run_pulse(settings)
    assert briefing.used_fixtures is True
    assert briefing.writer_model == "qwen/qwen3.8-27b"
    assert briefing.markdown.strip()
    assert (settings.output_dir / f"briefing-{date.today().isoformat()}.md").exists()
