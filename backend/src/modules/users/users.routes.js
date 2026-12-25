const express = require('express');
const validate = require('../../middleware/validate');
const { requireAuth, requirePermission } = require('../../middleware/auth');
const { PERMISSIONS } = require('../../config/constants');
const usersController = require('./users.controller');
const {
  createUserSchema,
  updateUserSchema,
  updateRolePermissionsSchema,
} = require('./users.validator');

const router = express.Router();

router.use(requireAuth);

router.get('/roles', requirePermission(PERMISSIONS.USERS_READ), usersController.listRoles);
router.get('/permissions', requirePermission(PERMISSIONS.ROLES_MANAGE), usersController.listPermissions);
router.put(
  '/roles/:id/permissions',
  requirePermission(PERMISSIONS.ROLES_MANAGE),
  validate(updateRolePermissionsSchema),
  usersController.updateRolePermissions
);

router.get('/', requirePermission(PERMISSIONS.USERS_READ), usersController.list);
router.post('/', requirePermission(PERMISSIONS.USERS_WRITE), validate(createUserSchema), usersController.create);
router.put('/:id', requirePermission(PERMISSIONS.USERS_WRITE), validate(updateUserSchema), usersController.update);
router.delete('/:id', requirePermission(PERMISSIONS.USERS_DELETE), usersController.remove);

module.exports = router;
