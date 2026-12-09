function notFound(req, res) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.path}`, errors: [] });
}
function errorHandler(err, req, res, next) {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({ success: false, message: status === 500 ? 'Internal server error' : err.message, errors: err.errors || [] });
}
module.exports = { notFound, errorHandler };
