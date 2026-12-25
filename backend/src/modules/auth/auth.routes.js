const express = require('express');
const validate = require('../../middleware/validate');
const { requireAuth, attachOptionalAuth } = require('../../middleware/auth');
const { authRateLimiter } = require('../../middleware/rateLimiter');
const { issueCsrfToken } = require('../../middleware/csrf');
const authController = require('./auth.controller');
const {
  loginSchema,
  changePasswordSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} = require('./auth.validator');

const router = express.Router();

router.get('/csrf', issueCsrfToken);
router.post('/login', authRateLimiter, validate(loginSchema), authController.login);
router.post('/logout', attachOptionalAuth, authController.logout);
router.get('/me', requireAuth, authController.me);
router.post('/change-password', requireAuth, validate(changePasswordSchema), authController.changePassword);
router.post('/forgot-password', authRateLimiter, validate(forgotPasswordSchema), authController.forgotPassword);
router.post('/reset-password', authRateLimiter, validate(resetPasswordSchema), authController.resetPassword);

module.exports = router;
