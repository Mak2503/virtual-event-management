const ApiResponse = require('../utils/api-response');

function notFoundHandler(req, res) {
  return ApiResponse.error(res, `Route ${req.originalUrl} not found`, 404);
}

function errorHandler(error, req, res, next) {
  const statusCode = error.statusCode || 500;
  return ApiResponse.error(res, error.message || 'Internal Server Error', statusCode, {
    stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
  });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
