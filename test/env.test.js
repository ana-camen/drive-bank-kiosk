const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { loadConfig, loadEnvFile } = require("../src/config/env");

test("loadConfig defaults PORT to 3000 and NODE_ENV to development", () => {
  const config = loadConfig({});
  assert.deepEqual(config, { port: 3000, nodeEnv: "development" });
});

test("loadConfig parses valid PORT and NODE_ENV", () => {
  const config = loadConfig({ PORT: "4500", NODE_ENV: "production" });
  assert.deepEqual(config, { port: 4500, nodeEnv: "production" });
});

test("loadConfig throws on invalid PORT", () => {
  for (const invalidPort of ["abc", "0", "70000"]) {
    assert.throws(
      () => loadConfig({ PORT: invalidPort }),
      { message: `Invalid PORT: ${invalidPort}` }
    );
  }
});

test("loadEnvFile reads temp .env without overriding existing env vars", () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "task-api-env-"));
  const envPath = path.join(tempDir, ".env");
  const prevPort = process.env.TEST_ENV_PORT;
  const prevSecret = process.env.TEST_ENV_SECRET;
  const prevExisting = process.env.TEST_ENV_EXISTING;

  try {
    fs.writeFileSync(
      envPath,
      [
        "# comment line",
        "",
        "TEST_ENV_PORT=4001",
        'TEST_ENV_SECRET="abc=123=="',
        "TEST_ENV_EXISTING=from-file",
      ].join("\n"),
      "utf8"
    );
    process.env.TEST_ENV_EXISTING = "from-shell";
    delete process.env.TEST_ENV_PORT;
    delete process.env.TEST_ENV_SECRET;

    loadEnvFile(envPath);
    loadEnvFile(path.join(tempDir, "missing.env"));

    assert.equal(process.env.TEST_ENV_PORT, "4001");
    assert.equal(process.env.TEST_ENV_SECRET, "abc=123==");
    assert.equal(process.env.TEST_ENV_EXISTING, "from-shell");
  } finally {
    if (prevPort === undefined) delete process.env.TEST_ENV_PORT;
    else process.env.TEST_ENV_PORT = prevPort;
    if (prevSecret === undefined) delete process.env.TEST_ENV_SECRET;
    else process.env.TEST_ENV_SECRET = prevSecret;
    if (prevExisting === undefined) delete process.env.TEST_ENV_EXISTING;
    else process.env.TEST_ENV_EXISTING = prevExisting;
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
});
