const path = require("node:path");
const { loadEnvFile, loadConfig } = require("./config/env");
const { createApp } = require("./app");

function startServer() {
  if (process.argv.includes("--env")) {
    loadEnvFile(path.resolve(process.cwd(), ".env"));
  }

  const config = loadConfig();
  const app = createApp();

  const server = app.listen(config.port, () => {
    console.log(`Server listening on port ${config.port} (${config.nodeEnv})`);
  });

  server.on("error", (error) => {
    console.error("Server failed to start:", error);
    process.exit(1);
  });

  const shutdown = (signal) => {
    console.log(`Received ${signal}, shutting down`);
    server.close(() => {
      process.exit(0);
    });
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));

  return server;
}

startServer();
