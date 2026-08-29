from __future__ import annotations

import json
import re
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlsplit, urlunsplit
from zoneinfo import ZoneInfo

from ai_pulse.models import NewsItem

IST = ZoneInfo("Asia/Kolkata")


def now_ist() -> datetime:
    return datetime.now(tz=IST)


def item_key(item: NewsItem) -> str:
    raw = str(item.url).strip()
    parts = urlsplit(raw)
    path = parts.path.rstrip("/") or "/"
    return urlunsplit((parts.scheme.lower(), parts.netloc.lower(), path, "", "")).lower()


def load_seen(path: Path) -> dict[str, str]:
    if not path.exists():
        return {}
    data = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(data, dict):
        return {}
    return {str(k): str(v) for k, v in data.items()}


def save_seen(path: Path, seen: dict[str, str]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(seen, indent=2, sort_keys=True) + "\n", encoding="utf-8")


def _parse_ts(value: str) -> datetime | None:
    try:
        dt = datetime.fromisoformat(value)
    except ValueError:
        return None
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt


def prune_seen(seen: dict[str, str], now: datetime, ttl_hours: int) -> dict[str, str]:
    cutoff = now - timedelta(hours=ttl_hours)
    kept: dict[str, str] = {}
    for key, stamp in seen.items():
        dt = _parse_ts(stamp)
        if dt is None or dt >= cutoff:
            kept[key] = stamp
    return kept


def split_new(
    items: list[NewsItem],
    seen: dict[str, str],
    now: datetime,
    ttl_hours: int,
) -> tuple[list[NewsItem], dict[str, str]]:
    seen = prune_seen(seen, now, ttl_hours)
    fresh: list[NewsItem] = []
    for item in items:
        if item_key(item) not in seen:
            fresh.append(item)
    return fresh, seen


def mark_seen(seen: dict[str, str], items: list[NewsItem], now: datetime) -> dict[str, str]:
    stamp = now.isoformat()
    updated = dict(seen)
    for item in items:
        updated[item_key(item)] = stamp
    return updated


def slugify(text: str, max_len: int = 48) -> str:
    ascii_text = (
        text.encode("ascii", "ignore").decode("ascii") if text else ""
    )
    slug = re.sub(r"[^a-z0-9]+", "-", ascii_text.lower()).strip("-")
    slug = slug[:max_len].rstrip("-")
    return slug or "pulse"


def post_filename(when: datetime, title: str) -> str:
    local = when.astimezone(IST)
    return f"{local:%Y-%m-%d-%H%M}-{slugify(title)}.md"


def yaml_quote(value: str) -> str:
    escaped = value.replace("\\", "\\\\").replace('"', '\\"')
    return f'"{escaped}"'


def render_frontmatter(
    title: str,
    when: datetime,
    sources: list[dict[str, str]],
    tags: list[str],
) -> str:
    local = when.astimezone(IST)
    lines = [
        "---",
        f"title: {yaml_quote(title)}",
        f"date: {local.isoformat()}",
        "sources:",
    ]
    for src in sources:
        lines.append(f"  - name: {yaml_quote(src['name'])}")
        lines.append(f"    url: {src['url']}")
    lines.append("tags:")
    for tag in tags:
        lines.append(f"  - {yaml_quote(tag)}")
    lines.append("---")
    return "\n".join(lines)


def strip_leading_h1(markdown: str) -> tuple[str, str | None]:
    lines = markdown.splitlines()
    title: str | None = None
    i = 0
    while i < len(lines) and not lines[i].strip():
        i += 1
    if i < len(lines) and lines[i].startswith("# "):
        title = lines[i][2:].strip()
        i += 1
        if i < len(lines) and not lines[i].strip():
            i += 1
    body = "\n".join(lines[i:]).strip()
    return body, title


def default_tags(items: list[NewsItem]) -> list[str]:
    tags = ["ai"]
    for item in items:
        source = re.sub(r"[^a-z0-9]+", "-", item.source.lower()).strip("-")
        if source and source not in tags:
            tags.append(source)
    return tags[:8]


def sources_from_items(items: list[NewsItem]) -> list[dict[str, str]]:
    seen_urls: set[str] = set()
    out: list[dict[str, str]] = []
    for item in items:
        url = str(item.url)
        if url in seen_urls:
            continue
        seen_urls.add(url)
        out.append({"name": item.source, "url": url})
    return out

