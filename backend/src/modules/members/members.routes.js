const express = require('express');
const validate = require('../../middleware/validate');
const { requireAuth, attachOptionalAuth, requirePermission } = require('../../middleware/auth');
const { PERMISSIONS } = require('../../config/constants');
const membersController = require('./members.controller');
const { createMemberSchema, updateMemberSchema } = require('./members.validator');

const router = express.Router();

router.get('/', attachOptionalAuth, membersController.list);
router.get('/:id', attachOptionalAuth, membersController.getOne);

router.post('/', requireAuth, requirePermission(PERMISSIONS.MEMBERS_WRITE), validate(createMemberSchema), membersController.create);
router.put('/:id', requireAuth, requirePermission(PERMISSIONS.MEMBERS_WRITE), validate(updateMemberSchema), membersController.update);
router.delete('/:id', requireAuth, requirePermission(PERMISSIONS.MEMBERS_DELETE), membersController.remove);

module.exports = router;
