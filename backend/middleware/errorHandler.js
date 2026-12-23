function notFoundHandler(req, res) {
  res.status(404).json({
    message: `API endpoint not found: ${req.method} ${req.originalUrl}`,
  });
}

function errorHandler(err, _req, res, _next) {
  const status = err.status || err.statusCode || 500;
  const message =
    status >= 500 && process.env.NODE_ENV === 'production'
      ? 'Internal server error. Please try again later.'
      : err.message || 'Unexpected error occurred.';

  if (status >= 500) {
    console.error('[SchemeSaathi Error]', err);
  }

  res.status(status).json({ message });
}

module.exports = { notFoundHandler, errorHandler };
