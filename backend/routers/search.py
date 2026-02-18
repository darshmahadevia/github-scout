"""Routes for GitHub search endpoints."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, HTTPException

from backend.schemas.github import SearchResult
from backend.services.github_client import GitHubAPIError, GitHubClient

router = APIRouter(prefix="/api", tags=["search"])
client = GitHubClient()


@router.get("/search/users", response_model=SearchResult)
async def search_users(q: str) -> SearchResult:
    try:
        data = await client.get("search/users", params={"q": q, "per_page": 20})
    except GitHubAPIError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
    return SearchResult(**data)


@router.get("/search/repositories", response_model=SearchResult)
async def search_repositories(q: str) -> SearchResult:
    try:
        data = await client.get(
            "search/repositories",
            params={"q": q, "per_page": 20, "sort": "stars"},
        )
    except GitHubAPIError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
    return SearchResult(**data)


@router.get("/trending", response_model=SearchResult)
async def trending_repositories(days: int = 7, per_page: int = 20) -> SearchResult:
    safe_days = max(1, min(days, 30))
    safe_per_page = max(1, min(per_page, 50))
    since_date = (datetime.now(timezone.utc) - timedelta(days=safe_days)).date()
    query = f"created:>{since_date.isoformat()}"
    try:
        data = await client.get(
            "search/repositories",
            params={
                "q": query,
                "per_page": safe_per_page,
                "sort": "stars",
                "order": "desc",
            },
        )
    except GitHubAPIError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
    return SearchResult(**data)
