const rateLimit = require('express-rate-limit');
const env = require('../config/env');

const buildLimiter = (max, message) =>
  rateLimit({
    windowMs: env.rateLimitWindowMs,
    max: env.isTest ? 10000 : max,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      error: {
        code: 'RATE_LIMITED',
        message,
      },
    },
  });

const apiRateLimiter = buildLimiter(
  env.rateLimitMax,
  'Too many requests from this IP. Please try again shortly.'
);

const authRateLimiter = buildLimiter(
  env.authRateLimitMax,
  'Too many authentication attempts. Please try again later.'
);

const submissionRateLimiter = buildLimiter(
  20,
  'Too many submissions from this IP. Please wait a few minutes and try again.'
);

module.exports = { apiRateLimiter, authRateLimiter, submissionRateLimiter };
