const express = require("express");
const { createRequestLogger } = require("./middleware/requestLogger");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");
const { healthRouter } = require("./routes/health");

function createApp(options = {}) {
  const app = express();

  app.use(createRequestLogger(options.logger));
  app.use(express.json());
  app.use(healthRouter);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
