const env = require('../config/env');
const ApiError = require('../utils/ApiError');
const { generateOpaqueToken, safeCompare } = require('../utils/token');

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

const setCsrfCookie = (res, token = generateOpaqueToken(24)) => {
  res.cookie(env.csrfCookieName, token, {
    httpOnly: false,
    sameSite: env.cookieSameSite,
    secure: env.cookieSecure,
    path: '/',
  });
  return token;
};

const issueCsrfToken = (req, res) => {
  const token = setCsrfCookie(res);
  return res.status(200).json({ success: true, data: { csrfToken: token } });
};

/**
 * Double-submit cookie CSRF protection for authenticated cookie-backed mutations.
 * Skips safe methods and public anonymous forms when no session cookie exists.
 */
const verifyCsrf = (req, res, next) => {
  if (SAFE_METHODS.has(req.method) || env.isTest) return next();

  const hasSessionCookie = Boolean(req.cookies?.[env.sessionCookieName]);
  if (!hasSessionCookie) return next();

  const cookieToken = req.cookies?.[env.csrfCookieName];
  const headerToken = req.headers['x-csrf-token'];

  if (!cookieToken || !headerToken || !safeCompare(cookieToken, headerToken)) {
    return next(ApiError.forbidden('Invalid or missing CSRF token'));
  }
  return next();
};

module.exports = { setCsrfCookie, issueCsrfToken, verifyCsrf };
