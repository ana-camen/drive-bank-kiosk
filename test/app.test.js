const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");
const express = require("express");
const { createApp } = require("../src/app");
const { errorHandler } = require("../src/middleware/errorHandler");

let server;
let baseUrl;
const loggedLines = [];

before(async () => {
  const app = createApp({
    logger: (line) => loggedLines.push(line),
  });
  server = app.listen(0);
  await once(server, "listening");
  baseUrl = `http://localhost:${server.address().port}`;
});

after(() => {
  server.close();
});

test("createApp serves GET /health on port 0 with 200 { status: 'ok' }", async () => {
  const response = await fetch(`${baseUrl}/health`);
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.deepEqual(body, { status: "ok" });
});

test("request logger emits method, path, status, duration without headers or body", async () => {
  const startIndex = loggedLines.length;
  const response = await fetch(`${baseUrl}/health?token=secret-query`, {
    headers: { Authorization: "Bearer secret-header-token" },
  });
  await response.json();

  const line = loggedLines.slice(startIndex).at(-1);
  assert.ok(line, "expected a request log line");
  assert.match(line, /^GET \/health 200 \d+\.\d+ms$/);
  assert.equal(line.includes("secret-query"), false);
  assert.equal(line.includes("secret-header-token"), false);
});

test("GET /unknown returns 404 with standard error payload", async () => {
  const response = await fetch(`${baseUrl}/unknown`);
  const body = await response.json();

  assert.equal(response.status, 404);
  assert.deepEqual(body, { error: "Route GET /unknown does not exist" });
});

test("malformed JSON body returns 400 JSON error without stack trace", async () => {
  const response = await fetch(`${baseUrl}/health`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: "{ invalid json",
  });
  const text = await response.text();
  const body = JSON.parse(text);

  assert.equal(response.status, 400);
  assert.equal(typeof body.error, "string");
  assert.ok(body.error.length > 0);
  assert.equal("stack" in body, false);
  assert.equal(text.includes("node_modules"), false);
});

test("async route error hits errorHandler returning 500 without stack trace", async () => {
  const errorApp = express();
  errorApp.get("/boom", async () => {
    throw new Error("internal database secret");
  });
  errorApp.use(errorHandler);

  const errorServer = errorApp.listen(0);
  await once(errorServer, "listening");

  try {
    const port = errorServer.address().port;
    const response = await fetch(`http://localhost:${port}/boom`);
    const text = await response.text();
    const body = JSON.parse(text);

    assert.equal(response.status, 500);
    assert.deepEqual(body, { error: "Internal server error" });
    assert.equal(text.includes("internal database secret"), false);
    assert.equal("stack" in body, false);
  } finally {
    errorServer.close();
  }
});
