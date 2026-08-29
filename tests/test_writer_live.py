from __future__ import annotations

from datetime import datetime
from zoneinfo import ZoneInfo

import pytest

from ai_pulse.config import load_settings
from ai_pulse.pipeline import run_pulse
from ai_pulse.researcher import load_fixture_items
from ai_pulse.writer import ping_writer, write_post


@pytest.mark.live_writer
def test_lm_studio_serves_configured_model():
    settings = load_settings()
    assert ping_writer(settings) == "qwen/qwen3.8-27b"


@pytest.mark.live_writer
def test_writer_drafts_post_from_fixtures():
    settings = load_settings()
    items = load_fixture_items(settings.fixture_path)
    markdown = write_post(items[:2], settings, "2026-08-29T13:45:00+05:30")
    assert "#" in markdown
    assert len(markdown) > 200
    assert "filmmakers, creators, and studios" in markdown.lower()


@pytest.mark.live_writer
def test_pipeline_writes_hourly_post(tmp_path, monkeypatch):
    settings = load_settings()
    settings.xai_api_key = ""
    settings.git_push = False
    settings.posts_dir = tmp_path / "posts"
    settings.seen_path = tmp_path / "seen.json"
    when = datetime(2026, 8, 29, 16, 10, tzinfo=ZoneInfo("Asia/Kolkata"))
    post = run_pulse(settings, when=when, git=False)
    assert post.published is True
    assert post.path is not None
    assert post.path.name.startswith("2026-08-29-1610-")
    text = post.path.read_text(encoding="utf-8")
    assert text.startswith("---")
    assert "date: 2026-08-29T16:10:00+05:30" in text
    assert "sources:" in text
    assert "filmmakers, creators, and studios" in text.lower()
