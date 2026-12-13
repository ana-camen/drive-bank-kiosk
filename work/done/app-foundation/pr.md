---
task: app-foundation
artifact: pr
branch: app-foundation
base: main
updated_commit: none
pr: https://github.com/ana-camen/drive-bank-kiosk/pull/1
---

# feat(app): bootstrap Express 5 REST API foundation

## Summary

Start a runnable, linted, and tested Express 5 REST API skeleton configured from environment variables, with request logging, a health check endpoint, and standard JSON 404 and error responses.

## Changes

- Initialize npm manifest, lockfile, scripts (`start`, `dev`, `lint`, `test`), `.env.example`, and ESLint 9 flat config (`package.json`, `package-lock.json`, `.env.example`, `eslint.config.js`).
- Add environment config validation (`PORT`, `NODE_ENV`) and built-in `.env` loader for `dev` (`src/config/env.js`).
- Add zero-dependency request logger, `404` not-found handler, and centralized `400`/`500` JSON error handler (`src/middleware/requestLogger.js`, `src/middleware/errorHandler.js`).
- Add `GET /health` router, `createApp` factory, and fail-fast `src/server.js` entry point (`src/routes/health.js`, `src/app.js`, `src/server.js`).
- Add unit and HTTP tests using `node:test` and `fetch` on port `0` (`test/env.test.js`, `test/app.test.js`).

## How to test

```bash
npm ci
npm test
```

- Run `npm run lint` to verify ESLint reports zero errors and warnings.
- Exploratory checks from `test-report.md` (round 1):
  - `PORT=3466 NODE_ENV=test-e2e npm start` + `GET /health` -> `200 {"status":"ok"}` and log line `GET /health 200 <duration>ms`.
  - `GET /unknown` / `POST /unknown` -> `404 {"error":"Route <METHOD> /unknown does not exist"}`.
  - Malformed JSON `POST /health` -> `400 {"error":"..."}` without stack trace.
  - `GET /health?token=secret-query` with `Authorization` header -> log line omits query string and headers.
  - `node src/server.js --env` with `.env` -> loads `.env`, serves `/health`, shuts down cleanly on `SIGTERM`; `PORT=abc` / `PORT=0` exits non-zero immediately; `npm run dev` starts with `--watch`; importing `createApp()` does not listen.

## Quality gates

| Gate | Task file | Result |
| --- | --- | --- |
| Plan critique | `critique.md`, round 1 | approved |
| Code review | `review.md`, round 1 | approved |
| Tests | `test-report.md`, round 1 | pass |

## Tech debt

- None

## Follow-ups

- None
