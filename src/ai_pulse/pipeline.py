from __future__ import annotations

from datetime import datetime

from ai_pulse.config import Settings, load_settings
from ai_pulse.models import PulsePost, SourceRef
from ai_pulse.publish import publish_git
from ai_pulse.researcher import fetch_news
from ai_pulse.seen import (
    default_tags,
    load_seen,
    mark_seen,
    now_ist,
    post_filename,
    render_frontmatter,
    save_seen,
    sources_from_items,
    split_new,
    strip_leading_h1,
)
from ai_pulse.writer import write_post


def run_pulse(
    settings: Settings | None = None,
    when: datetime | None = None,
    *,
    git: bool | None = None,
) -> PulsePost:
    settings = settings or load_settings()
    stamp = when or now_ist()
    do_git = settings.git_push if git is None else git

    items, used_fixtures = fetch_news(settings)
    seen = load_seen(settings.seen_path)
    fresh, seen = split_new(items, seen, stamp, settings.seen_ttl_hours)

    if len(fresh) < settings.min_new_items:
        reason = (
            f"skip: {len(fresh)} new item(s) in the last {settings.seen_ttl_hours}h "
            f"(need {settings.min_new_items})"
        )
        print(reason)
        return PulsePost(
            title="",
            date=stamp,
            markdown="",
            items=fresh,
            used_fixtures=used_fixtures,
            writer_model=settings.lm_studio_model,
            published=False,
            skip_reason=reason,
        )

    markdown = write_post(fresh, settings, stamp.isoformat())
    body, h1 = strip_leading_h1(markdown)
    title = h1 or fresh[0].title
    sources = sources_from_items(fresh)
    tags = default_tags(fresh)
    front = render_frontmatter(title, stamp, sources, tags)
    document = f"{front}\n\n{body}\n"

    settings.posts_dir.mkdir(parents=True, exist_ok=True)
    path = settings.posts_dir / post_filename(stamp, title)
    path.write_text(document, encoding="utf-8")

    seen = mark_seen(seen, fresh, stamp)
    save_seen(settings.seen_path, seen)

    if do_git:
        publish_git(
            [path, settings.seen_path],
            f"Publish {path.name}",
            push=True,
        )

    print(f"Wrote {path}")
    return PulsePost(
        title=title,
        date=stamp,
        markdown=document,
        items=fresh,
        sources=[SourceRef.model_validate(s) for s in sources],
        tags=tags,
        used_fixtures=used_fixtures,
        writer_model=settings.lm_studio_model,
        path=path,
        published=True,
    )
