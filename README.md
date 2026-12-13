# Task API

A REST API for personal tasks (to-dos): users register, sign in with a JSON Web Token and manage their own tasks. Node.js and Express 5; data in a local JSON file first, in Cloud Firestore later.

Status: Express 5 API foundation is implemented (`GET /health`). Remaining increments are listed in `docs/ROADMAP.md`.

## Features

| Feature | Interface | Since |
| --- | --- | --- |
| Health check | `GET /health` -> `200 { "status": "ok" }` | app-foundation |
| Request logging | Logs method, path, status, and duration per request | app-foundation |
| JSON error handling | `404` on unknown routes, `400` on malformed JSON, `500` on unhandled errors | app-foundation |

## Requirements

- Node.js 18.19.1 or newer (Node 22+ supported), with npm
- Git, and GitHub CLI (`gh`) for pull requests
- A coding agent that reads skills, for example Antigravity CLI (`agy`)

## Configuration

Copy `.env.example` to `.env` for local development (`npm run dev` reads `.env` via `--env` without overriding existing environment variables):

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `PORT` | no | `3000` | HTTP port (`1`–`65535`); invalid values fail fast on startup |
| `NODE_ENV` | no | `development` | Runtime environment name |

## Install, run and test

```bash
npm ci
npm start        # runs node src/server.js
npm run dev      # runs node --watch src/server.js --env
npm run lint     # runs ESLint
npm test         # runs node:test suite
```

## Development workflow

Every change is a task that goes through eight phases, each one a skill in `.agents/skills/`; the rules are in `AGENTS.md`. A task starts with `/task-scoping`, which takes the next roadmap item when it gets no request. The later phases (`/task-planning`, `/task-plan-critique`, `/task-development`, `/task-code-review`, `/task-testing`, `/task-gitops`, `/task-doc-updates`) find the task from the current branch. The files of a task are in `work/<slug>/` while it is open and in `work/done/<slug>/` after it is finished.

The skills do not depend on this project; `.agents/README.md` explains how to use them in another one.
