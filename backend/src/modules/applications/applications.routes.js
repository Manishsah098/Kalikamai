const express = require('express');
const validate = require('../../middleware/validate');
const { requireAuth, requirePermission } = require('../../middleware/auth');
const { submissionRateLimiter } = require('../../middleware/rateLimiter');
const { PERMISSIONS } = require('../../config/constants');
const applicationsController = require('./applications.controller');
const { createApplicationSchema, updateApplicationStatusSchema } = require('./applications.validator');

const router = express.Router();

router.post('/', submissionRateLimiter, validate(createApplicationSchema), applicationsController.create);

router.get('/', requireAuth, requirePermission(PERMISSIONS.APPLICATIONS_READ), applicationsController.list);
router.patch(
  '/:id/status',
  requireAuth,
  requirePermission(PERMISSIONS.APPLICATIONS_WRITE),
  validate(updateApplicationStatusSchema),
  applicationsController.updateStatus
);
router.delete('/:id', requireAuth, requirePermission(PERMISSIONS.APPLICATIONS_DELETE), applicationsController.remove);

module.exports = router;
