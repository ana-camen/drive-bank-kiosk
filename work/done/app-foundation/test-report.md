---
task: app-foundation
artifact: test-report
round: 1
tested_commit: c468415
verdict: pass
---

# Test report: app-foundation, round 1

## Environment

- Node.js v18.19.1 (npm 9.2.0), Linux 6.18.58.1-microsoft-standard-WSL2 x86_64 GNU/Linux, in-memory and local `.env` configuration (no persistent storage or external services)

## Automated tests

- Clean install and test command (`npm ci && npm test`): 9 passed, 0 failed, 0 skipped
- Lint command (`npm run lint`): 0 errors, 0 warnings

| Plan test | Exists | Result |
| --- | --- | --- |
| T1 | yes | pass |
| T2 | yes | pass |
| T3 | yes | pass |
| T4 | yes | pass |
| T5 | yes | pass |
| T6 | yes | pass |
| T7 | yes | pass |
| T8 | yes | pass |
| T9 | yes | pass |

## Acceptance criteria

| Requirement | Verified by | Result |
| --- | --- | --- |
| R1 | T5, check E8 | pass |
| R2 | T1, T2, T3, T4, checks E5, E6, E7 | pass |
| R3 | T5, check E1 | pass |
| R4 | T6, checks E1, E2, E3, E4 | pass |
| R5 | T7, check E2 | pass |
| R6 | T8, T9, check E3 | pass |
| R7 | `npm ci`, `npm test`, `npm run lint`, checks E1, E6 | pass |

## Exploratory checks

| ID | Action | Expected | Actual | Result |
| --- | --- | --- | --- | --- |
| E1 | Start `PORT=3466 NODE_ENV=test-e2e npm start` and request `GET /health` | `200 {"status":"ok"}` and log line `GET /health 200 <duration>ms` | `200 {"status":"ok"}` and stdout logged `GET /health 200 5.3ms` | pass |
| E2 | Request `GET /unknown` and `POST /unknown` against running server | `404` with `Route <METHOD> /unknown does not exist` | `404 {"error":"Route GET /unknown does not exist"}` and `404 {"error":"Route POST /unknown does not exist"}` | pass |
| E3 | Request `POST /health` with `Content-Type: application/json` and body `{bad json` | `400` JSON `{ "error": "<message>" }` without stack trace | `400 {"error":"Unexpected token b in JSON at position 1"}` | pass |
| E4 | Request `GET /health?token=secret-query` with `Authorization: Bearer secret-header` | `200 {"status":"ok"}` and log omits query string and headers | `200 {"status":"ok"}` and stdout logged `GET /health 200 0.9ms` | pass |
| E5 | Run `node src/server.js --env` in temp dir with `.env` (`PORT=3467`, `NODE_ENV=staging`), request `GET /health`, then send `SIGTERM` | Listens on `3467 (staging)`, serves `200 {"status":"ok"}`, shuts down with code `0` | Logged `Server listening on port 3467 (staging)`, returned `200 {"status":"ok"}`, `Received SIGTERM, shutting down`, exited `0` | pass |
| E6 | Start `PORT=3468 NODE_ENV=development npm run dev` and request `GET /health` | Watch server starts on `3468` and returns `200 {"status":"ok"}` | Logged `Server listening on port 3468 (development)` and returned `200 {"status":"ok"}` | pass |
| E7 | Run `PORT=abc node src/server.js` and `PORT=0 node src/server.js` | Immediate non-zero exit with `Invalid PORT` error | Both exited with code `1` (`Error: Invalid PORT: abc`, `Error: Invalid PORT: 0`) | pass |
| E8 | Run `node -e "const { createApp } = require('./src/app'); createApp(); console.log('app-created');"` | Exits `0` immediately without starting a listener | Exited `0` and printed `app-created` | pass |

## Failures

| ID | Description | Steps to reproduce | Severity |
| --- | --- | --- | --- |
| None | | | |

## Known issues to record

| Description | Severity |
| --- | --- |
| None | |

## Decision

pass: continue with task-gitops.
