"""Configuration settings for GitHub Scout backend."""

from __future__ import annotations

import os
from dataclasses import dataclass


@dataclass(frozen=True)
class Settings:
    github_api_base: str
    github_token: str | None
    cache_ttl_seconds: int


def load_settings() -> Settings:
    github_api_base = os.getenv("GITHUB_API_BASE", "https://api.github.com")
    github_token = os.getenv("GITHUB_TOKEN")
    cache_ttl_seconds = int(os.getenv("CACHE_TTL_SECONDS", "60"))
    return Settings(
        github_api_base=github_api_base,
        github_token=github_token,
        cache_ttl_seconds=cache_ttl_seconds,
    )


settings = load_settings()
