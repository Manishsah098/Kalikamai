const express = require('express');
const validate = require('../../middleware/validate');
const { requireAuth, requirePermission } = require('../../middleware/auth');
const { submissionRateLimiter } = require('../../middleware/rateLimiter');
const { PERMISSIONS } = require('../../config/constants');
const volunteersController = require('./volunteers.controller');
const { createVolunteerSchema, updateVolunteerStatusSchema } = require('./volunteers.validator');

const router = express.Router();

router.post('/', submissionRateLimiter, validate(createVolunteerSchema), volunteersController.create);

router.get('/export/csv', requireAuth, requirePermission(PERMISSIONS.VOLUNTEERS_EXPORT), volunteersController.exportCsv);
router.get('/', requireAuth, requirePermission(PERMISSIONS.VOLUNTEERS_READ), volunteersController.list);
router.get('/:id', requireAuth, requirePermission(PERMISSIONS.VOLUNTEERS_READ), volunteersController.getOne);
router.patch(
  '/:id/status',
  requireAuth,
  requirePermission(PERMISSIONS.VOLUNTEERS_WRITE),
  validate(updateVolunteerStatusSchema),
  volunteersController.updateStatus
);
router.delete('/:id', requireAuth, requirePermission(PERMISSIONS.VOLUNTEERS_DELETE), volunteersController.remove);

module.exports = router;
