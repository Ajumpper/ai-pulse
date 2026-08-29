from __future__ import annotations

import argparse
import sys

from ai_pulse.config import load_settings
from ai_pulse.pipeline import run_pulse
from ai_pulse.writer import ping_writer


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        prog="ai-pulse",
        description="Research AI news (Grok or fixtures) and write a briefing locally.",
    )
    sub = parser.add_subparsers(dest="cmd", required=True)

    sub.add_parser("run", help="Fetch news and write today's briefing")
    sub.add_parser("check-writer", help="Ping LM Studio and confirm the configured model")

    args = parser.parse_args(argv)
    settings = load_settings()

    if args.cmd == "check-writer":
        model = ping_writer(settings)
        print(f"LM Studio ok — {model} at {settings.lm_studio_base_url}")
        return 0

    briefing = run_pulse(settings)
    source = "fixture news items" if briefing.used_fixtures else "xAI Grok"
    print(f"Headline: {briefing.headline}")
    print(f"Items: {len(briefing.items)} ({source})")
    print(f"Writer: {briefing.writer_model}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
