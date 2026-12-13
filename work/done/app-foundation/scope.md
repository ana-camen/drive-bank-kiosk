---
task: app-foundation
artifact: scope
version: 1
status: confirmed
branch: app-foundation
roadmap_item: app-foundation
---

# Scope: App Foundation

## Goal

Start a runnable, linted, and tested Express 5 REST API skeleton configured from environment variables, with request logging, a health check endpoint, and standard JSON 404 and error responses.

## Requirements

| ID | Requirement | Acceptance criterion |
| --- | --- | --- |
| R1 | Separate the Express 5 app factory (`API-7`, CommonJS) from the server entry point. | Given the app factory is imported in a test, when bound to port `0`, then it serves requests without starting a default listener on import. |
| R2 | Load `PORT` and `NODE_ENV` from environment variables, with a built-in `.env` reader for `npm run dev` on Node 18.19.1+. | Given valid environment config (default `PORT` `3000`) or `.env` in `dev`, when config loads, then the server uses the configured port and fails fast on an invalid port. |
| R3 | Expose `GET /health` returning `{ "status": "ok" }` (`API-2`, `API-3`). | Given a running server, when `GET /health` is requested, then it responds with status `200` and JSON `{ "status": "ok" }`. |
| R4 | Log each completed HTTP request (method, path, status, duration) with zero extra runtime dependencies (`SEC-10`). | Given an HTTP request completes, when the response finishes, then one log line with method, path, status, and duration is emitted without headers or bodies. |
| R5 | Return `{ "error": "..." }` JSON with `404` for unknown routes (`API-4`, `API-6`). | Given an unregistered route, when `GET /unknown` is requested, then the server responds with status `404` and `{ "error": "Route GET /unknown does not exist" }`. |
| R6 | Parse JSON bodies and handle malformed JSON (`400`) and unexpected errors (`500`) in one 4-arg error handler (`API-4`, `API-6`). | Given malformed JSON or an unhandled error, when processed, then the error middleware returns `400` or `500` with `{ "error": "<message>" }` and no stack trace. |
| R7 | Configure `npm start`, `npm run dev`, `npm run lint` (`JS-10`), and `npm test` (`TEST-1`, `TEST-2`). | Given dependencies are installed, when `npm run lint` and `npm test` run, then ESLint reports zero issues and all `node:test` HTTP tests pass. |

## Out of scope

- Authentication, `JWT_SECRET`, and user/task endpoints (roadmap items #2–#7).
- `helmet`, `cors`, and rate limiting (`SEC-7`, `SEC-8`), deferred to auth/security tasks.
- Persistence storage (local JSON file or Cloud Firestore).

## Options considered

| Option | Pros | Cons | Decision |
| --- | --- | --- | --- |
| Express 5 (`5.3.0`) | Matches `D1` and `JS-7` async error propagation; supports Node 18+ | Uses the 1-runtime-dependency slot | chosen |
| Custom zero-dep request logger | Fits 1-dep budget; full control to omit secrets (`SEC-10`) | Fewer formatting presets than `morgan` | chosen |
| `morgan` (`1.12.1`) or `pino-http` | Mature Express logging middleware | Adds 2nd/3rd runtime dependency, exceeding increment budget | rejected |
| Node 18.19.1+ compatible setup (built-in `.env` loader + ESLint 9.x compatible with Node 18.18+) | Works in current Node `v18.19.1` environment without `--env-file` or Node upgrade | Differs slightly from `node --env-file=.env` in `AGENTS.md` | chosen |
| Strict Node 22+ (`node --env-file=.env`, ESLint 10.17.0) | Matches `README.md` / `AGENTS.md` literally | Fails on current Node `v18.19.1` environment | rejected |

Sources:

- `docs/standards/api.md` (PWCC Express & REST APIs)
- `express` v5.3.0 (npmjs.com) and Express 5 Node 18+ requirement (expressjs.com)
- `eslint` v9 (`>=18.18.0` baseline) vs v10.17.0 (`^20.19.0 || ^22.13.0 || >=24`, npmjs.com / eslint.org)
- `morgan` v1.12.1 and `pino-http` (npmjs.com)

## Constraints and assumptions

- Runtime environment has Node.js `v18.19.1` and npm `9.2.0`; code and ESLint version must run cleanly on Node `18.19.1` (while remaining compatible with Node 22+).
- CommonJS modules (`require` / `module.exports`) and `node:` built-in prefixes (`JS-6`).
- `.env` stays untracked per `.gitignore` (`GIT-4`); an example `.env.example` may be committed without secrets.

## Impact

- Code areas touched: `package.json`, `package-lock.json`, `eslint.config.js`, `.env.example`, `src/` (app, server, config, logging/error middleware), `test/` (`node:test` HTTP tests).
- Blast radius: low — greenfield codebase (`src/` and `test/` do not exist yet).
- Increment budget: fits — ~150 lines of production code across ~6 files, 1 runtime dependency (`express`), ESLint as devDependency.

## Split and placeholders

None — fits within one increment.

## Follow-ups

- None

## Open questions

- None
