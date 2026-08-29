from __future__ import annotations

from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

from ai_pulse.models import NewsItem
from ai_pulse.seen import (
    item_key,
    mark_seen,
    post_filename,
    prune_seen,
    render_frontmatter,
    slugify,
    split_new,
    strip_leading_h1,
)

IST = ZoneInfo("Asia/Kolkata")


def _item(title: str, url: str) -> NewsItem:
    return NewsItem(title=title, url=url, source="Lab", summary="s")


def test_slugify_and_filename():
    when = datetime(2026, 8, 29, 13, 45, tzinfo=IST)
    name = post_filename(when, "Qwen3.8-27B lands as a laptop-class VLM")
    assert name.startswith("2026-08-29-1345-")
    assert name.endswith(".md")
    assert slugify("Hello, World!") == "hello-world"


def test_split_new_and_48h_prune():
    now = datetime(2026, 8, 29, 14, 0, tzinfo=IST)
    a = _item("A", "https://ex.com/a")
    b = _item("B", "https://ex.com/b/")
    old = (now - timedelta(hours=49)).isoformat()
    seen = {item_key(a): old, "https://ex.com/stale": old}
    fresh, seen = split_new([a, b], seen, now, 48)
    assert [item_key(i) for i in fresh] == [item_key(a), item_key(b)]
    seen = mark_seen(seen, fresh, now)
    fresh2, _ = split_new([a, b], seen, now, 48)
    assert fresh2 == []
    pruned = prune_seen({"https://ex.com/stale": old}, now, 48)
    assert pruned == {}


def test_frontmatter_ist_and_strip_h1():
    when = datetime(2026, 8, 29, 13, 45, tzinfo=IST)
    fm = render_frontmatter(
        "Title",
        when,
        [{"name": "Reuters", "url": "https://reuters.com/x"}],
        ["ai"],
    )
    assert "date: 2026-08-29T13:45:00+05:30" in fm
    assert "title: \"Title\"" in fm
    body, title = strip_leading_h1("# Hello\n\nBody")
    assert title == "Hello"
    assert body == "Body"
