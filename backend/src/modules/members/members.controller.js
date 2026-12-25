const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');
const { logAuditEvent } = require('../../middleware/audit');
const membersService = require('./members.service');

const list = asyncHandler(async (req, res) => {
  const { items, pagination } = await membersService.listMembers(req.query, Boolean(req.user));
  return ApiResponse.paginated(res, items, pagination, 'Members retrieved');
});

const getOne = asyncHandler(async (req, res) => {
  const member = await membersService.getMemberById(req.params.id, Boolean(req.user));
  return ApiResponse.success(res, member, 'Member retrieved');
});

const create = asyncHandler(async (req, res) => {
  const member = await membersService.createMember(req.body);
  await logAuditEvent({
    req,
    action: 'MEMBER_CREATED',
    entity: 'Member',
    entityId: member.id,
    metadata: { name: member.name, role: member.role },
  });
  return ApiResponse.created(res, member, 'Member added successfully');
});

const update = asyncHandler(async (req, res) => {
  const member = await membersService.updateMember(req.params.id, req.body);
  await logAuditEvent({
    req,
    action: 'MEMBER_UPDATED',
    entity: 'Member',
    entityId: member.id,
    metadata: { name: member.name },
  });
  return ApiResponse.success(res, member, 'Member updated successfully');
});

const remove = asyncHandler(async (req, res) => {
  await membersService.deleteMember(req.params.id);
  await logAuditEvent({
    req,
    action: 'MEMBER_DELETED',
    entity: 'Member',
    entityId: req.params.id,
  });
  return ApiResponse.success(res, null, 'Member deleted successfully');
});

module.exports = { list, getOne, create, update, remove };
