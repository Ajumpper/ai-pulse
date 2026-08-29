from __future__ import annotations

from pydantic import BaseModel, Field, HttpUrl


class NewsItem(BaseModel):
    title: str
    url: HttpUrl | str
    source: str
    summary: str
    published: str | None = None
    why_it_matters: str | None = None


class Briefing(BaseModel):
    headline: str
    markdown: str
    items: list[NewsItem] = Field(default_factory=list)
    used_fixtures: bool = False
    writer_model: str = ""
