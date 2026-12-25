const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');
const { logAuditEvent } = require('../../middleware/audit');
const usersService = require('./users.service');

const list = asyncHandler(async (req, res) => {
  const { items, pagination } = await usersService.listUsers(req.query);
  return ApiResponse.paginated(res, items, pagination, 'Users retrieved');
});

const create = asyncHandler(async (req, res) => {
  const user = await usersService.createUser(req.body);
  await logAuditEvent({
    req,
    action: 'USER_CREATED',
    entity: 'User',
    entityId: user.id,
    metadata: { email: user.email, role: user.role?.name },
  });
  return ApiResponse.created(res, user, 'Admin user created successfully');
});

const update = asyncHandler(async (req, res) => {
  const user = await usersService.updateUser(req.params.id, req.body, req.user.id);
  await logAuditEvent({
    req,
    action: 'USER_UPDATED',
    entity: 'User',
    entityId: user.id,
    metadata: { isActive: user.isActive, roleId: req.body.roleId },
  });
  return ApiResponse.success(res, user, 'User updated successfully');
});

const remove = asyncHandler(async (req, res) => {
  await usersService.deleteUser(req.params.id, req.user.id);
  await logAuditEvent({
    req,
    action: 'USER_DELETED',
    entity: 'User',
    entityId: req.params.id,
  });
  return ApiResponse.success(res, null, 'User deleted successfully');
});

const listRoles = asyncHandler(async (req, res) => {
  const roles = await usersService.listRoles();
  return ApiResponse.success(res, roles, 'Roles retrieved');
});

const listPermissions = asyncHandler(async (req, res) => {
  const permissions = await usersService.listPermissions();
  return ApiResponse.success(res, permissions, 'Permissions retrieved');
});

const updateRolePermissions = asyncHandler(async (req, res) => {
  const role = await usersService.updateRolePermissions(req.params.id, req.body.permissionIds);
  await logAuditEvent({
    req,
    action: 'ROLE_PERMISSIONS_UPDATED',
    entity: 'Role',
    entityId: role.id,
    metadata: { count: req.body.permissionIds.length },
  });
  return ApiResponse.success(res, role, 'Role permissions updated');
});

module.exports = {
  list,
  create,
  update,
  remove,
  listRoles,
  listPermissions,
  updateRolePermissions,
};
