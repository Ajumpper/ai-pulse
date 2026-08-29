"""AI Pulse — Grok researches AI news, a local model writes the briefing."""

from ai_pulse.models import Briefing, NewsItem
from ai_pulse.pipeline import run_pulse

__all__ = ["Briefing", "NewsItem", "run_pulse"]
__version__ = "0.1.0"
