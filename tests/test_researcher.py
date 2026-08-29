from __future__ import annotations

from ai_pulse.parse import extract_json, strip_thinking
from ai_pulse.researcher import _parse_items, load_fixture_items


def test_strip_thinking_removes_qwen_blocks():
    raw = "<think>plan the brief</think>\n# AI Pulse\nHello"
    assert strip_thinking(raw) == "# AI Pulse\nHello"


def test_extract_json_from_fenced_array():
    text = 'noise\n```json\n[{"title": "A", "url": "https://ex.com", "source": "X", "summary": "s"}]\n```'
    data = extract_json(text)
    items = _parse_items(data)
    assert items[0].title == "A"


def test_fixtures_load():
    from ai_pulse.config import load_settings

    items = load_fixture_items(load_settings().fixture_path)
    assert len(items) >= 3
    assert all(item.title and item.url for item in items)
