const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');
const { logAuditEvent } = require('../../middleware/audit');
const applicationsService = require('./applications.service');

const create = asyncHandler(async (req, res) => {
  const appRecord = await applicationsService.submitApplication(req.body);
  return ApiResponse.created(res, { id: appRecord.id, vacancy: appRecord.vacancy }, 'Application submitted successfully');
});

const list = asyncHandler(async (req, res) => {
  const { items, pagination } = await applicationsService.listApplications(req.query);
  return ApiResponse.paginated(res, items, pagination, 'Applications retrieved');
});

const updateStatus = asyncHandler(async (req, res) => {
  const updated = await applicationsService.updateApplicationStatus(req.params.id, req.body);
  await logAuditEvent({
    req,
    action: 'APPLICATION_STATUS_UPDATED',
    entity: 'JobApplication',
    entityId: updated.id,
    metadata: { status: updated.status },
  });
  return ApiResponse.success(res, updated, 'Application status updated');
});

const remove = asyncHandler(async (req, res) => {
  await applicationsService.deleteApplication(req.params.id);
  await logAuditEvent({
    req,
    action: 'APPLICATION_DELETED',
    entity: 'JobApplication',
    entityId: req.params.id,
  });
  return ApiResponse.success(res, null, 'Application deleted');
});

module.exports = { create, list, updateStatus, remove };
