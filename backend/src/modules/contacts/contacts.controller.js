const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');
const { logAuditEvent } = require('../../middleware/audit');
const contactsService = require('./contacts.service');

const create = asyncHandler(async (req, res) => {
  const contact = await contactsService.createContact(req.body);
  return ApiResponse.created(
    res,
    { id: contact.id },
    'Thank you for reaching out! We have received your message.'
  );
});

const list = asyncHandler(async (req, res) => {
  const { items, pagination } = await contactsService.listContacts(req.query);
  return ApiResponse.paginated(res, items, pagination, 'Contacts retrieved');
});

const getOne = asyncHandler(async (req, res) => {
  const contact = await contactsService.getContactById(req.params.id);
  return ApiResponse.success(res, contact, 'Contact retrieved');
});

const updateStatus = asyncHandler(async (req, res) => {
  const updated = await contactsService.updateContactStatus(req.params.id, req.body);
  await logAuditEvent({
    req,
    action: 'CONTACT_STATUS_UPDATED',
    entity: 'Contact',
    entityId: updated.id,
    metadata: { status: updated.status, isRead: updated.isRead },
  });
  return ApiResponse.success(res, updated, 'Contact inquiry updated');
});

const remove = asyncHandler(async (req, res) => {
  await contactsService.deleteContact(req.params.id);
  await logAuditEvent({
    req,
    action: 'CONTACT_DELETED',
    entity: 'Contact',
    entityId: req.params.id,
  });
  return ApiResponse.success(res, null, 'Contact inquiry deleted');
});

module.exports = { create, list, getOne, updateStatus, remove };
