"""Routes for meta endpoints like rate limits."""

from __future__ import annotations

from fastapi import APIRouter, HTTPException

from backend.schemas.github import RateLimitInfo
from backend.services.github_client import GitHubAPIError, GitHubClient

router = APIRouter(prefix="/api", tags=["meta"])
client = GitHubClient()


@router.get("/rate_limit", response_model=RateLimitInfo)
async def rate_limit() -> RateLimitInfo:
    try:
        data = await client.get("rate_limit")
    except GitHubAPIError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
    return RateLimitInfo(**data)
