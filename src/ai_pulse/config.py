from __future__ import annotations

from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

ROOT = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=ROOT / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    xai_api_key: str = ""
    xai_base_url: str = "https://api.x.ai/v1"
    xai_model: str = "grok-4.6"

    lm_studio_base_url: str = "http://localhost:1234/v1"
    lm_studio_model: str = "qwen/qwen3.8-27b"
    lm_studio_api_key: str = "lm-studio"

    fixture_path: Path = Field(default=ROOT / "fixtures" / "news_items.json")
    posts_dir: Path = Field(default=ROOT / "src" / "content" / "posts")
    seen_path: Path = Field(default=ROOT / "state" / "seen.json")
    git_push: bool = True
    min_new_items: int = 2
    seen_ttl_hours: int = 48

    @property
    def has_xai_key(self) -> bool:
        return bool(self.xai_api_key.strip())


def load_settings() -> Settings:
    return Settings()
