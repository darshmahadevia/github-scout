# GitHub Scout

[![GitHub Repo](https://img.shields.io/badge/GitHub-github--scout-181717?logo=github)](https://github.com/darshmahadevia/github-scout)
[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/darshmahadevia/github-scout)

Lightweight GitHub explorer using FastAPI for the backend and a vanilla HTML/CSS/JS frontend.

## Features
- User profile lookup + repos
- Repo details + issues + pull requests + languages
- User and repo search
- Rate limit status

## Local setup

Backend:
1. `python -m venv .venv`
2. `source .venv/bin/activate`
3. `pip install -r backend/requirements.txt`
4. `uvicorn backend.main:app --reload`

Then open `http://127.0.0.1:8000` in your browser.

Optional env vars:
- `GITHUB_TOKEN` for higher rate limits
- `CACHE_TTL_SECONDS` (default 60)

## Render deployment
Use a single web service:

1. Push this repo to GitHub.
2. In Render, create a new Web Service from the repo.
3. Build command: `pip install -r backend/requirements.txt`
4. Start command: `uvicorn backend.main:app --host 0.0.0.0 --port $PORT`
5. Add env vars if desired (`GITHUB_TOKEN`, `CACHE_TTL_SECONDS`).
