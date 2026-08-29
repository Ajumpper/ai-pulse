from __future__ import annotations

import json
import re
from typing import Any

_FENCE = re.compile(r"```(?:json)?\s*([\s\S]*?)```", re.IGNORECASE)
_THINK = re.compile(r"<think>[\s\S]*?</think>", re.IGNORECASE)


def strip_thinking(text: str) -> str:
    cleaned = _THINK.sub("", text)
    return cleaned.strip()


def extract_json(text: str) -> Any:
    """Pull the first JSON object or array out of model output."""
    raw = strip_thinking(text)
    fenced = _FENCE.search(raw)
    if fenced:
        raw = fenced.group(1).strip()
    decoder = json.JSONDecoder()
    for i, ch in enumerate(raw):
        if ch in "{[":
            try:
                value, _end = decoder.raw_decode(raw[i:])
                return value
            except json.JSONDecodeError:
                continue
    raise ValueError("No JSON object or array found in model output")
