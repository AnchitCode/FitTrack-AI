/**
 * Wraps an async Express handler so that rejected promises
 * are forwarded to Express error middleware instead of crashing.
 */
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = asyncHandler;
