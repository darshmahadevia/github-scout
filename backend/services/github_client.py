"""GitHub API client with simple caching and error mapping."""

from __future__ import annotations

import time
from dataclasses import dataclass
from typing import Any

import httpx

from backend.core.config import settings


class GitHubAPIError(Exception):
    def __init__(self, status_code: int, message: str) -> None:
        super().__init__(message)
        self.status_code = status_code
        self.message = message


@dataclass
class CacheEntry:
    value: Any
    expires_at: float


class SimpleTTLCache:
    def __init__(self, ttl_seconds: int) -> None:
        self.ttl_seconds = ttl_seconds
        self._store: dict[str, CacheEntry] = {}

    def get(self, key: str) -> Any | None:
        entry = self._store.get(key)
        if not entry:
            return None
        if entry.expires_at < time.time():
            self._store.pop(key, None)
            return None
        return entry.value

    def set(self, key: str, value: Any) -> None:
        self._store[key] = CacheEntry(
            value=value,
            expires_at=time.time() + self.ttl_seconds,
        )


class GitHubClient:
    def __init__(self) -> None:
        self.base_url = settings.github_api_base.rstrip("/")
        self.cache = SimpleTTLCache(settings.cache_ttl_seconds)

    def _headers(self) -> dict[str, str]:
        headers = {
            "Accept": "application/vnd.github+json",
            "User-Agent": "github-scout",
        }
        if settings.github_token:
            headers["Authorization"] = f"Bearer {settings.github_token}"
        return headers

    async def get(self, path: str, params: dict[str, Any] | None = None) -> Any:
        url = f"{self.base_url}/{path.lstrip('/')}"
        cache_key = f"GET:{url}:{params}"
        cached = self.cache.get(cache_key)
        if cached is not None:
            return cached

        async with httpx.AsyncClient(timeout=15) as client:
            response = await client.get(url, headers=self._headers(), params=params)
        if response.status_code >= 400:
            message = self._extract_error_message(response)
            raise GitHubAPIError(response.status_code, message)

        data = response.json()
        self.cache.set(cache_key, data)
        return data

    @staticmethod
    def _extract_error_message(response: httpx.Response) -> str:
        try:
            payload = response.json()
        except ValueError:
            return response.text or "GitHub API error"
        if isinstance(payload, dict) and "message" in payload:
            return str(payload.get("message"))
        return "GitHub API error"
