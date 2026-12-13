const MIN_ERROR_STATUS = 400;
const MAX_ERROR_STATUS = 599;
const SERVER_ERROR_STATUS = 500;

function notFoundHandler(req, res) {
  res.status(404).json({ error: `Route ${req.method} ${req.path} does not exist` });
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  const rawStatus = error?.status ?? error?.statusCode;
  const status =
    Number.isInteger(rawStatus) && rawStatus >= MIN_ERROR_STATUS && rawStatus <= MAX_ERROR_STATUS
      ? rawStatus
      : SERVER_ERROR_STATUS;

  if (status >= SERVER_ERROR_STATUS) {
    console.error(error);
  }

  const message =
    status >= SERVER_ERROR_STATUS
      ? "Internal server error"
      : error?.message || "Bad request";

  return res.status(status).json({ error: message });
}

module.exports = { notFoundHandler, errorHandler };
