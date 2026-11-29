const fs = require("fs");

const errorHandler = async (err, req, res, next) => {
  // Remove uploaded file if the operation failed
  if (req.file && req.file.path && !req.pictureSaved) {
    try {
      await fs.promises.unlink(req.file.path);
    } catch (error) {
      if (error.code !== "ENOENT") {
        console.error("Upload cleanup failed");
      }
    }
  }

  if (res.headersSent) {
    return next(err);
  }

  // Mongoose validation error
  if (err.name === "ValidationError") {
    return res.status(400).json({
      message: "Validation failed",
      errors: Object.values(err.errors).map(error => ({
        field: error.path,
        message: "Invalid field value"
      }))
    });
  }

  // Invalid MongoDB data
  if (err.name === "CastError") {
    return res.status(400).json({
      message: "Invalid data"
    });
  }

  // Duplicate record
  if (err.code === 11000) {
    return res.status(409).json({
      message: "Duplicate record already exists"
    });
  }

  // Invalid JSON
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      message: "Invalid JSON request"
    });
  }

  // Multer upload errors
  if (err.name === "MulterError") {
    return res.status(400).json({
      message: err.code === "LIMIT_FILE_SIZE"
        ? "Profile picture must not exceed 2 MB"
        : "Invalid file upload"
    });
  }

  // Authentication errors
  if (
    err.name === "JsonWebTokenError" ||
    err.name === "TokenExpiredError"
  ) {
    return res.status(401).json({
      message: "Invalid or expired session"
    });
  }

  // Known HTTP errors
  const status = err.status || err.statusCode;

  const messages = {
    400: "Bad request",
    401: "Unauthorized",
    403: "Access denied",
    404: "Resource not found",
    409: "Duplicate record",
    413: "Request is too large",
    429: "Too many requests. Please try again later."
  };

  if (Object.prototype.hasOwnProperty.call(messages, status)) {
    return res.status(Number(status)).json({
      message: messages[status]
    });
  }

  // Safe logging without sensitive information
  console.error("Internal server error");

  return res.status(500).json({
    message: "Internal server error"
  });
};

module.exports = errorHandler;