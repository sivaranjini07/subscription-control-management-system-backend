
const notFound = (req, res, next) => {
  const error = new Error(
    `Route not found: ${req.originalUrl}`
  );

  error.statusCode = 404;
  next(error);
};

const errorHandler = (err, req, res, next) => {
  // Get the status code from the error
  let statusCode = err.statusCode || res.statusCode || 500;

  if (statusCode === 200) {
    statusCode = 500;
  }

  // Mongoose errors
  if (
    err.name === "CastError" ||
    err.name === "ValidationError"
  ) {
    statusCode = 400;
  }

  // Duplicate MongoDB records
  if (err.code === 11000) {
    statusCode = 409;
  }

  // JWT errors
  if (
    err.name === "JsonWebTokenError" ||
    err.name === "TokenExpiredError"
  ) {
    statusCode = 401;
  }

  res.status(statusCode).json({
    success: false,
    message: err.message || "Internal Server Error"
  });
};

module.exports = {
  notFound,
  errorHandler
};
