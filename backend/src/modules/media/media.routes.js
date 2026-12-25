const express = require('express');
const { requireAuth, requirePermission } = require('../../middleware/auth');
const { uploadImage } = require('../../middleware/upload');
const { PERMISSIONS } = require('../../config/constants');
const mediaController = require('./media.controller');

const router = express.Router();

router.use(requireAuth);

router.get('/', requirePermission(PERMISSIONS.MEDIA_READ), mediaController.list);
router.post('/upload', requirePermission(PERMISSIONS.MEDIA_UPLOAD), uploadImage.single('image'), mediaController.upload);
router.delete('/:id', requirePermission(PERMISSIONS.MEDIA_DELETE), mediaController.remove);

module.exports = router;
