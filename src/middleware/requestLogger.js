const NANOSECONDS_PER_MILLISECOND = 1e6;

function createRequestLogger(log = console.log) {
  return function requestLogger(req, res, next) {
    const startNs = process.hrtime.bigint();

    res.on("finish", () => {
      const durationMs = Number(process.hrtime.bigint() - startNs) / NANOSECONDS_PER_MILLISECOND;
      // Log only method, path (without query string), status, and duration to avoid leaking secrets (SEC-10).
      log(`${req.method} ${req.path} ${res.statusCode} ${durationMs.toFixed(1)}ms`);
    });

    next();
  };
}

module.exports = { createRequestLogger };
