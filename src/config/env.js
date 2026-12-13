const fs = require("node:fs");

const DEFAULT_PORT = 3000;
const MIN_PORT = 1;
const MAX_PORT = 65535;
const DEFAULT_NODE_ENV = "development";

function parseEnvLine(line) {
  const trimmed = line.trim();
  if (trimmed === "" || trimmed.startsWith("#")) {
    return null;
  }

  // Split on the first "=" so values containing "=" (such as base64 secrets) stay intact.
  const separatorIndex = trimmed.indexOf("=");
  if (separatorIndex <= 0) {
    return null;
  }

  const key = trimmed.slice(0, separatorIndex).trim();
  if (key === "") {
    return null;
  }

  let value = trimmed.slice(separatorIndex + 1).trim();
  const hasDoubleQuotes = value.startsWith('"') && value.endsWith('"');
  const hasSingleQuotes = value.startsWith("'") && value.endsWith("'");
  if (value.length >= 2 && (hasDoubleQuotes || hasSingleQuotes)) {
    value = value.slice(1, -1);
  }

  return { key, value };
}

function loadEnvFile(filePath) {
  let content;
  try {
    content = fs.readFileSync(filePath, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") {
      return;
    }
    throw error;
  }

  for (const line of content.split(/\r?\n/)) {
    const entry = parseEnvLine(line);
    if (entry !== null && process.env[entry.key] === undefined) {
      process.env[entry.key] = entry.value;
    }
  }
}

function loadConfig(env = process.env) {
  const rawPort = env.PORT;
  const port = rawPort === undefined || rawPort === "" ? DEFAULT_PORT : Number(rawPort);
  if (!Number.isInteger(port) || port < MIN_PORT || port > MAX_PORT) {
    throw new Error(`Invalid PORT: ${rawPort}`);
  }

  const rawNodeEnv = env.NODE_ENV;
  const nodeEnv =
    typeof rawNodeEnv === "string" && rawNodeEnv.trim() !== ""
      ? rawNodeEnv.trim()
      : DEFAULT_NODE_ENV;

  return { port, nodeEnv };
}

module.exports = { loadEnvFile, loadConfig };
