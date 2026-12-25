const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');
const { logAuditEvent } = require('../../middleware/audit');
const volunteersService = require('./volunteers.service');

const create = asyncHandler(async (req, res) => {
  const volunteer = await volunteersService.createVolunteer(req.body);
  return ApiResponse.created(
    res,
    { id: volunteer.id },
    'Thank you for registering! Our team will contact you soon.'
  );
});

const list = asyncHandler(async (req, res) => {
  const { items, pagination } = await volunteersService.listVolunteers(req.query);
  return ApiResponse.paginated(res, items, pagination, 'Volunteers retrieved');
});

const getOne = asyncHandler(async (req, res) => {
  const volunteer = await volunteersService.getVolunteerById(req.params.id);
  return ApiResponse.success(res, volunteer, 'Volunteer retrieved');
});

const updateStatus = asyncHandler(async (req, res) => {
  const updated = await volunteersService.updateVolunteerStatus(req.params.id, req.body);
  await logAuditEvent({
    req,
    action: 'VOLUNTEER_STATUS_UPDATED',
    entity: 'Volunteer',
    entityId: updated.id,
    metadata: { status: updated.status },
  });
  return ApiResponse.success(res, updated, 'Volunteer status updated');
});

const remove = asyncHandler(async (req, res) => {
  await volunteersService.deleteVolunteer(req.params.id);
  await logAuditEvent({
    req,
    action: 'VOLUNTEER_DELETED',
    entity: 'Volunteer',
    entityId: req.params.id,
  });
  return ApiResponse.success(res, null, 'Volunteer application deleted');
});

const exportCsv = asyncHandler(async (req, res) => {
  const csv = await volunteersService.exportVolunteersCsv(req.query);
  await logAuditEvent({
    req,
    action: 'VOLUNTEERS_EXPORTED_CSV',
    entity: 'Volunteer',
  });
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="kalikamai-volunteers.csv"');
  return res.status(200).send(csv);
});

module.exports = { create, list, getOne, updateStatus, remove, exportCsv };
