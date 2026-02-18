"""Routes for GitHub repository data."""

from __future__ import annotations

from fastapi import APIRouter, HTTPException

from backend.schemas.github import IssueSummary, PullSummary, RepoDetails
from backend.services.github_client import GitHubAPIError, GitHubClient

router = APIRouter(prefix="/api", tags=["repos"])
client = GitHubClient()


@router.get("/repo/{owner}/{repo}", response_model=RepoDetails)
async def get_repo(owner: str, repo: str) -> RepoDetails:
    try:
        data = await client.get(f"repos/{owner}/{repo}")
    except GitHubAPIError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
    return RepoDetails(**data)


@router.get("/repo/{owner}/{repo}/issues", response_model=list[IssueSummary])
async def get_repo_issues(owner: str, repo: str) -> list[IssueSummary]:
    try:
        data = await client.get(
            f"repos/{owner}/{repo}/issues",
            params={"state": "open", "per_page": 50},
        )
    except GitHubAPIError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc

    issues = [item for item in data if "pull_request" not in item]
    return [IssueSummary(**issue) for issue in issues]


@router.get("/repo/{owner}/{repo}/pulls", response_model=list[PullSummary])
async def get_repo_pulls(owner: str, repo: str) -> list[PullSummary]:
    try:
        data = await client.get(
            f"repos/{owner}/{repo}/pulls",
            params={"state": "open", "per_page": 50},
        )
    except GitHubAPIError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
    return [PullSummary(**pull) for pull in data]


@router.get("/repo/{owner}/{repo}/languages")
async def get_repo_languages(owner: str, repo: str) -> dict[str, int]:
    try:
        data = await client.get(f"repos/{owner}/{repo}/languages")
    except GitHubAPIError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc
    return data
