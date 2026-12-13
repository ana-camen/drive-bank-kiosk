---
task: app-foundation
artifact: dev-log
plan_version: 1
round: 1
status: done
---

# Development log: app-foundation

One entry per increment, in commit order: a plan step, or a fix in a fix round. The code review reads the increments one by one, so each entry says what the reviewer needs to know about its commit.

## Increment 1: 1. Initialize npm dependencies and scripts

- Commit: `5123742` chore(init): initialize npm dependencies and scripts
- Changes: `package.json`: created manifest with `start`, `dev`, `lint`, `test` scripts and `express` `^5.0.0`, `eslint` `^9.0.0`, `@eslint/js` `^9.0.0`; `package-lock.json`: generated lockfile (`express@5.3.0`, `eslint@9.39.5`, `@eslint/js@9.39.5`); `.env.example`: added `PORT=3000` and `NODE_ENV=development`.
- Decisions: set `"private": true` in `package.json` to prevent accidental publishing.
- Tests: ran `npm test` (0 tests, 0 failures, exit 0).
- Review focus: `package.json` scripts (`dev` uses `node --watch src/server.js --env` for Node 18.19.1 compatibility) and single runtime dependency (`express`).
- Deviation from the plan: none.

## Increment 2: 2. Add ESLint 9 flat config (`eslint.config.js`)

- Commit: `40d1a44` chore(lint): add ESLint 9 flat config
- Changes: `eslint.config.js`: added ESLint 9 flat config for CommonJS (`ecmaVersion: 2022`), `node_modules/**` and `coverage/**` ignores, `@eslint/js` recommended rules, Node globals (`process`, `console`, `fetch`, `Buffer`, `setTimeout`, `clearTimeout`), and `eqeqeq`, `prefer-const`, `no-var`, `no-unused-vars` (`argsIgnorePattern: "^_"`).
- Decisions: verified `sourceType: "commonjs"` provides `require`, `module`, and `exports` under ESLint 9 without extra global declarations.
- Tests: ran `npm run lint` (0 problems) and `npm test` (0 tests, 0 failures).
- Review focus: rule alignment with `JS-10` and `argsIgnorePattern: "^_"` for Express 4-arg error middleware.
- Deviation from the plan: none.

## Increment 3: 3. Implement environment config and `.env` loader (`src/config/env.js`)

- Commit: `fe8f9f1` feat(config): add environment config and .env loader
- Changes: `src/config/env.js`: added `loadEnvFile(filePath)` (ignoring `ENOENT`, skipping blanks/comments, splitting on first `=`, stripping matching quotes, preserving existing `process.env` keys) and pure `loadConfig(env = process.env)` validating `PORT` (`1..65535`, default `3000`) and `NODE_ENV` (default `"development"`).
- Decisions: extracted `parseEnvLine` helper and split on first `indexOf("=")` (per critique suggestion) so values containing `=` are preserved intact; `loadConfig` checks `typeof rawNodeEnv === "string"` before `.trim()`.
- Tests: ran `npm run lint` and `npm test` (unit tests for `env.js` follow in Step 6).
- Review focus: `loadEnvFile` non-override precedence (`process.env[key] === undefined`), `ENOENT` handling, and `loadConfig` port range validation.
- Deviation from the plan: none.

## Increment 4: 4. Implement request logging, 404, and error middleware

- Commit: `b18c1f9` feat(middleware): add request logger, 404, and error handlers
- Changes: `src/middleware/requestLogger.js`: added `createRequestLogger(log = console.log)` logging `${req.method} ${req.path} ${res.statusCode} ${durationMs.toFixed(1)}ms` on `res` `finish` using `process.hrtime.bigint()`; `src/middleware/errorHandler.js`: added `notFoundHandler` (`404`) and 4-arg `errorHandler` (`400..599` clamping, hiding 5xx messages/stack traces).
- Decisions: added `res.headersSent` guard and `400..599` status clamping per critique suggestion; checked `error?.status ?? error?.statusCode` to support standard Express/http-errors properties.
- Tests: ran `npm run lint` and `npm test` (HTTP tests follow in Step 6).
- Review focus: `SEC-10` compliance in `requestLogger` (no query string, headers, or body logged) and `API-6` compliance in `errorHandler` (no stack trace or internal error message on 5xx).
- Deviation from the plan: none.

## Increment 5: 5. Implement health route, app factory, and server entry point

- Commit: `bee0f3f` feat(app): add health route, app factory, and server entry point
- Changes: `src/routes/health.js`: added `healthRouter` (`GET /health` -> `200 { status: "ok" }`); `src/app.js`: added `createApp(options)` wiring `createRequestLogger(options.logger)`, `express.json()`, `healthRouter`, `notFoundHandler`, `errorHandler` without listening; `src/server.js`: added `startServer()` loading `.env` when `--env` is passed, validating config, listening on `config.port`, and handling `error`, `SIGINT`, and `SIGTERM`.
- Decisions: added `server.on("error", ...)` exit `1` and graceful `SIGINT`/`SIGTERM` shutdown in `startServer()` as planned.
- Tests: ran `npm run lint`, `npm test`, and verified `PORT=abc node src/server.js` exits with code `1` immediately.
- Review focus: middleware order in `src/app.js` and fail-fast startup in `src/server.js`.
- Deviation from the plan: none.

## Increment 6: 6. Write unit and HTTP tests

- Commit: `ca09ab8` test(app): add unit and HTTP tests for config and app
- Changes: `test/env.test.js`: added unit tests T1–T4 for `loadConfig` and `loadEnvFile`; `test/app.test.js`: added HTTP tests T5–T9 for `createApp`, `requestLogger`, `notFoundHandler`, and `errorHandler` on port `0` via `fetch`.
- Decisions: used isolated temp directory (`fs.mkdtempSync`) and restored mutated `process.env` test keys in `finally` (`TEST-4`); verified query string and `Authorization` header are excluded from request logs (`T6`).
- Tests: `T1` (`loadConfig` defaults), `T2` (`loadConfig` custom values), `T3` (`loadConfig` invalid `PORT`), `T4` (`loadEnvFile` temp `.env` + non-override + `ENOENT`), `T5` (`GET /health` 200), `T6` (request logger output), `T7` (`GET /unknown` 404), `T8` (malformed JSON 400), `T9` (async error 500 without stack trace).
- Review focus: test isolation (`TEST-4`), ephemeral port `0` cleanup (`TEST-2`), and verification that 400/500 responses leak no stack traces.
- Deviation from the plan: none.

## Commands

| Command | Result |
| --- | --- |
| test: `npm test` | 9 passed, 0 failed |
| lint: `npm run lint` | no problems |

## Notes for testing

- Run `npm start` for standard startup (`PORT` default `3000`, `NODE_ENV` default `development`), or `npm run dev` to load `.env` automatically with `--watch`.
