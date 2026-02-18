"""Schema definitions for GitHub responses."""

from __future__ import annotations

from typing import Any

from pydantic import BaseModel


class UserProfile(BaseModel):
    login: str
    name: str | None = None
    bio: str | None = None
    avatar_url: str | None = None
    html_url: str | None = None
    followers: int | None = None
    following: int | None = None
    public_repos: int | None = None
    location: str | None = None


class RepoSummary(BaseModel):
    name: str
    full_name: str
    html_url: str
    description: str | None = None
    stargazers_count: int | None = None
    forks_count: int | None = None
    language: str | None = None
    open_issues_count: int | None = None


class IssueSummary(BaseModel):
    title: str
    html_url: str
    state: str | None = None
    user: dict[str, Any] | None = None


class PullSummary(BaseModel):
    title: str
    html_url: str
    state: str | None = None
    user: dict[str, Any] | None = None


class RepoDetails(BaseModel):
    name: str
    full_name: str
    html_url: str
    description: str | None = None
    stargazers_count: int | None = None
    forks_count: int | None = None
    language: str | None = None
    open_issues_count: int | None = None
    watchers_count: int | None = None


class SearchResult(BaseModel):
    total_count: int
    items: list[dict[str, Any]]


class RateLimitInfo(BaseModel):
    resources: dict[str, Any]
    rate: dict[str, Any]
