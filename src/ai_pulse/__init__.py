"""AI Pulse — Grok researches AI news, a local model writes hourly posts."""

from ai_pulse.models import NewsItem, PulsePost
from ai_pulse.pipeline import run_pulse

__all__ = ["NewsItem", "PulsePost", "run_pulse"]
__version__ = "0.1.0"
