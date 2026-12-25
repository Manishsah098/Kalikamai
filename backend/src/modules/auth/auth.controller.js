const env = require('../../config/env');
const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');
const { setCsrfCookie } = require('../../middleware/csrf');
const { logAuditEvent } = require('../../middleware/audit');
const authService = require('./auth.service');

const getCookieOptions = (expiresAt) => ({
  httpOnly: true,
  sameSite: env.cookieSameSite,
  secure: env.cookieSecure,
  path: '/',
  ...(expiresAt ? { expires: expiresAt } : {}),
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const result = await authService.login({
    email,
    password,
    userAgent: req.headers['user-agent'],
    ipAddress: req.ip,
  });

  res.cookie(env.sessionCookieName, result.sessionToken, getCookieOptions(result.expiresAt));
  const csrfToken = setCsrfCookie(res);

  await logAuditEvent({
    req,
    userId: result.user.id,
    action: 'AUTH_LOGIN',
    entity: 'User',
    entityId: result.user.id,
  });

  return ApiResponse.success(
    res,
    { user: result.user, csrfToken, expiresAt: result.expiresAt },
    'Logged in successfully'
  );
});

const logout = asyncHandler(async (req, res) => {
  const rawToken = req.cookies?.[env.sessionCookieName];
  await authService.logout(rawToken);

  if (req.user?.id) {
    await logAuditEvent({
      req,
      userId: req.user.id,
      action: 'AUTH_LOGOUT',
      entity: 'User',
      entityId: req.user.id,
    });
  }

  res.clearCookie(env.sessionCookieName, getCookieOptions());
  res.clearCookie(env.csrfCookieName, { path: '/' });
  return ApiResponse.success(res, null, 'Logged out successfully');
});

const me = asyncHandler(async (req, res) => {
  const csrfToken = req.cookies?.[env.csrfCookieName] || setCsrfCookie(res);
  return ApiResponse.success(res, { user: req.user, csrfToken }, 'Authenticated user profile');
});

const changePassword = asyncHandler(async (req, res) => {
  await authService.changePassword({
    userId: req.user.id,
    currentPassword: req.body.currentPassword,
    newPassword: req.body.newPassword,
    currentSessionId: req.sessionRecord?.id,
  });

  await logAuditEvent({
    req,
    userId: req.user.id,
    action: 'AUTH_PASSWORD_CHANGED',
    entity: 'User',
    entityId: req.user.id,
  });

  return ApiResponse.success(res, null, 'Password updated successfully');
});

const forgotPassword = asyncHandler(async (req, res) => {
  const result = await authService.createPasswordResetToken(req.body.email);
  if (result.created) {
    await logAuditEvent({
      req,
      userId: result.userId,
      action: 'AUTH_PASSWORD_RESET_REQUESTED',
      entity: 'User',
      entityId: result.userId,
    });
  }
  return ApiResponse.success(
    res,
    result.rawToken ? { devResetToken: result.rawToken, expiresAt: result.expiresAt } : null,
    'If an active account exists for that email, a password reset link has been generated.'
  );
});

const resetPassword = asyncHandler(async (req, res) => {
  const result = await authService.resetPassword(req.body);
  await logAuditEvent({
    req,
    userId: result.userId,
    action: 'AUTH_PASSWORD_RESET_COMPLETED',
    entity: 'User',
    entityId: result.userId,
  });
  return ApiResponse.success(res, null, 'Password has been reset. You may now log in.');
});

module.exports = {
  login,
  logout,
  me,
  changePassword,
  forgotPassword,
  resetPassword,
};
