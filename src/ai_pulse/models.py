from __future__ import annotations

from datetime import datetime
from pathlib import Path

from pydantic import BaseModel, Field, HttpUrl


class NewsItem(BaseModel):
    title: str
    url: HttpUrl | str
    source: str
    summary: str
    published: str | None = None
    why_it_matters: str | None = None


class SourceRef(BaseModel):
    name: str
    url: str


class PulsePost(BaseModel):
    title: str
    date: datetime
    markdown: str
    items: list[NewsItem] = Field(default_factory=list)
    sources: list[SourceRef] = Field(default_factory=list)
    tags: list[str] = Field(default_factory=list)
    used_fixtures: bool = False
    writer_model: str = ""
    path: Path | None = None
    published: bool = False
    skip_reason: str | None = None
