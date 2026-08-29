from __future__ import annotations

from datetime import datetime
from zoneinfo import ZoneInfo

from ai_pulse.config import load_settings
from ai_pulse.models import NewsItem
from ai_pulse.pipeline import run_pulse
from ai_pulse.seen import item_key, save_seen


def test_pipeline_skips_when_fewer_than_two_new(tmp_path, monkeypatch):
    settings = load_settings()
    settings.git_push = False
    settings.posts_dir = tmp_path / "posts"
    settings.seen_path = tmp_path / "seen.json"
    settings.min_new_items = 2
    now = datetime(2026, 8, 29, 15, 0, tzinfo=ZoneInfo("Asia/Kolkata"))
    items = [
        NewsItem(title="A", url="https://ex.com/a", source="S", summary="s"),
        NewsItem(title="B", url="https://ex.com/b", source="S", summary="s"),
    ]
    save_seen(settings.seen_path, {item_key(items[0]): now.isoformat()})
    monkeypatch.setattr("ai_pulse.pipeline.fetch_news", lambda _s: (items, True))
    monkeypatch.setattr(
        "ai_pulse.pipeline.write_post",
        lambda *a, **k: (_ for _ in ()).throw(AssertionError("writer should not run")),
    )
    post = run_pulse(settings, when=now, git=False)
    assert post.published is False
    assert post.skip_reason
    assert not list(settings.posts_dir.glob("*.md")) if settings.posts_dir.exists() else True
