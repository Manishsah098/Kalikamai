const express = require('express');
const validate = require('../../middleware/validate');
const { requireAuth, requirePermission } = require('../../middleware/auth');
const { submissionRateLimiter } = require('../../middleware/rateLimiter');
const { PERMISSIONS } = require('../../config/constants');
const contactsController = require('./contacts.controller');
const { createContactSchema, updateContactStatusSchema } = require('./contacts.validator');

const router = express.Router();

router.post('/', submissionRateLimiter, validate(createContactSchema), contactsController.create);

router.get('/', requireAuth, requirePermission(PERMISSIONS.CONTACTS_READ), contactsController.list);
router.get('/:id', requireAuth, requirePermission(PERMISSIONS.CONTACTS_READ), contactsController.getOne);
router.patch(
  '/:id/status',
  requireAuth,
  requirePermission(PERMISSIONS.CONTACTS_WRITE),
  validate(updateContactStatusSchema),
  contactsController.updateStatus
);
router.delete('/:id', requireAuth, requirePermission(PERMISSIONS.CONTACTS_DELETE), contactsController.remove);

module.exports = router;
