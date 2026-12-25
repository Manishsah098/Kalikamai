const env = require('../config/env');
const logger = require('../config/logger');
const ApiError = require('../utils/ApiError');

const notFoundHandler = (req, res, next) => {
  next(ApiError.notFound(`Endpoint not found: ${req.method} ${req.originalUrl}`));
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let details = err.details || null;
  let code = err.code || 'INTERNAL_ERROR';

  // Prisma known request errors
  if (err.code === 'P2002') {
    statusCode = 409;
    const fields = Array.isArray(err.meta?.target) ? err.meta.target.join(', ') : 'field';
    message = `A record with this ${fields} already exists.`;
    code = 'UNIQUE_CONSTRAINT';
  } else if (err.code === 'P2025') {
    statusCode = 404;
    message = 'The requested record was not found.';
    code = 'NOT_FOUND';
  } else if (err.code === 'P2003') {
    statusCode = 400;
    message = 'Invalid reference to a related record.';
    code = 'FOREIGN_KEY_CONSTRAINT';
  }

  // Multer upload errors
  if (err.name === 'MulterError') {
    statusCode = 400;
    code = 'UPLOAD_ERROR';
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = `File exceeds the maximum allowed size of ${env.maxUploadSizeMb} MB.`;
    } else {
      message = err.message;
    }
  }

  // Malformed JSON body
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    code = 'INVALID_JSON';
    message = 'Malformed JSON request body.';
  }

  if (statusCode >= 500) {
    logger.error(err.message || 'Unhandled error', {
      path: req.originalUrl,
      method: req.method,
      code: err.code,
      ...(env.isProduction ? {} : { stack: err.stack }),
    });
    if (env.isProduction && !err.isOperational) {
      message = 'An unexpected error occurred. Please try again later.';
      details = null;
    }
  }

  return res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
      ...(details ? { details } : {}),
      ...(env.isProduction ? {} : { stack: statusCode >= 500 ? err.stack : undefined }),
    },
  });
};

module.exports = { notFoundHandler, errorHandler };
