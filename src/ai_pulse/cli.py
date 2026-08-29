from __future__ import annotations

import argparse
import sys

from ai_pulse.config import load_settings
from ai_pulse.pipeline import run_pulse
from ai_pulse.writer import ping_writer


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        prog="ai-pulse",
        description="Research AI news and publish an hourly Astro post.",
    )
    sub = parser.add_subparsers(dest="cmd", required=True)

    run = sub.add_parser("run", help="Fetch news and write an hourly post if there are 2+ new items")
    run.add_argument("--no-push", action="store_true", help="Skip git commit and push")
    sub.add_parser("check-writer", help="Ping LM Studio and confirm the configured model")

    args = parser.parse_args(argv)
    settings = load_settings()

    if args.cmd == "check-writer":
        model = ping_writer(settings)
        print(f"LM Studio ok — {model} at {settings.lm_studio_base_url}")
        return 0

    post = run_pulse(settings, git=not args.no_push)
    if not post.published:
        return 0
    source = "fixture news items" if post.used_fixtures else "xAI Grok"
    print(f"Title: {post.title}")
    print(f"Items: {len(post.items)} ({source})")
    print(f"Writer: {post.writer_model}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
