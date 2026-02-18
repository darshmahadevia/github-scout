"""Routes for GitHub user data."""

from __future__ import annotations

from fastapi import APIRouter, HTTPException

from backend.schemas.github import RepoSummary, UserProfile
from backend.services.github_client import GitHubAPIError, GitHubClient

router = APIRouter(prefix="/api", tags=["users"])
client = GitHubClient()


@router.get("/user/{username}", response_model=UserProfile)
async def get_user(username: str) -> UserProfile:
    try:
        data = await client.get(f"users/{username}")
    except GitHubAPIError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
    return UserProfile(**data)


@router.get("/user/{username}/repos", response_model=list[RepoSummary])
async def get_user_repos(username: str) -> list[RepoSummary]:
    try:
        data = await client.get(f"users/{username}/repos", params={"per_page": 100})
    except GitHubAPIError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
    return [RepoSummary(**repo) for repo in data]
