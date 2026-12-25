const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');
const { logAuditEvent } = require('../../middleware/audit');
const mediaService = require('./media.service');

const upload = asyncHandler(async (req, res) => {
  const media = await mediaService.uploadMedia({
    file: req.file,
    altText: req.body?.altText,
    folder: req.body?.folder,
    uploadedById: req.user.id,
  });

  await logAuditEvent({
    req,
    action: 'MEDIA_UPLOADED',
    entity: 'Media',
    entityId: media.id,
    metadata: { provider: media.provider, folder: media.folder, sizeBytes: media.sizeBytes },
  });

  return ApiResponse.created(res, media, 'Image uploaded successfully');
});

const list = asyncHandler(async (req, res) => {
  const { items, pagination } = await mediaService.listMedia(req.query);
  return ApiResponse.paginated(res, items, pagination, 'Media library retrieved');
});

const remove = asyncHandler(async (req, res) => {
  await mediaService.deleteMedia(req.params.id);
  await logAuditEvent({
    req,
    action: 'MEDIA_DELETED',
    entity: 'Media',
    entityId: req.params.id,
  });
  return ApiResponse.success(res, null, 'Media deleted successfully');
});

module.exports = { upload, list, remove };
