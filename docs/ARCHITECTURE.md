# Architecture

## Overview

A stateless REST API: Node.js 18.19.1 or newer (Node 22+ supported), Express 5, CommonJS modules. Clients exchange JSON over HTTP; authenticated requests will carry a JSON Web Token in the `Authorization` header as later increments in `docs/ROADMAP.md` land.

## Components

| Component | Location | Responsibility |
| --- | --- | --- |
| App factory | `src/app.js` | Wires request logger, JSON parser, routes, 404 handler, and error handler (`createApp`) without listening (`app-foundation`) |
| Server entry point | `src/server.js` | Loads `.env` when `--env` is passed, validates config, starts HTTP listener, and handles `SIGINT`/`SIGTERM` (`app-foundation`) |
| Environment config | `src/config/env.js` | Parses `.env` without overriding shell env (`loadEnvFile`) and validates `PORT` and `NODE_ENV` (`loadConfig`) (`app-foundation`) |
| Request logger | `src/middleware/requestLogger.js` | Logs method, path (without query string), status, and duration in ms on response finish (`app-foundation`) |
| Error handlers | `src/middleware/errorHandler.js` | Returns JSON `404` for unknown routes (`notFoundHandler`) and `400`/`500` JSON responses (`errorHandler`) (`app-foundation`) |
| Health router | `src/routes/health.js` | Exposes `GET /health` returning `200 { "status": "ok" }` (`app-foundation`) |

## Data model

| Entity | Fields | Stored in |
| --- | --- | --- |
| None yet | | |

## Request flow

`HTTP request -> createRequestLogger -> express.json() -> healthRouter -> notFoundHandler (404) -> errorHandler (4xx/5xx JSON)` (`app-foundation`).

## Decisions

| ID | Decision | Reason | Task |
| --- | --- | --- | --- |
| D1 | Node.js 22 or newer, Express 5, CommonJS modules | the stack of the PWCC course; Express 5 sends rejected promises from async routes to the error handler | before the first task |
| D2 | All persistence behind one storage module: a local JSON file first, Cloud Firestore later | the switch to Firestore must not change routes or business logic (`DATA-1`) | before the first task |
| D3 | Stateless authentication with JSON Web Tokens in the `Authorization` header | REST statelessness (`SEC-3`, `SEC-4`) | before the first task |
| D4 | Tests with `node:test` and `fetch` against the app started on a free port | no extra test framework (`TEST-1`, `TEST-2`) | before the first task |
| D5 | Built-in `.env` loader (`--env`) and ESLint 9 (`^9.0.0`) instead of `node --env-file` and ESLint 10 | supports the Node `18.19.1` runtime environment while remaining compatible with Node 22+ | app-foundation |
| D6 | Zero-dependency request logger (`createRequestLogger`) using `process.hrtime.bigint()` | stays within the 1-runtime-dependency increment budget and omits query strings, headers, and bodies (`SEC-10`) | app-foundation |
