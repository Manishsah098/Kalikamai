const multer = require('multer');
const env = require('../config/env');
const { ALLOWED_IMAGE_MIME_TYPES } = require('../config/constants');
const ApiError = require('../utils/ApiError');

const storage = multer.memoryStorage();

const imageFileFilter = (req, file, cb) => {
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.mimetype)) {
    return cb(
      ApiError.badRequest(
        `Invalid file type "${file.mimetype}". Allowed types: JPEG, PNG, WebP, GIF.`
      )
    );
  }
  return cb(null, true);
};

const uploadImage = multer({
  storage,
  fileFilter: imageFileFilter,
  limits: {
    fileSize: env.maxUploadSizeMb * 1024 * 1024,
    files: 1,
  },
});

module.exports = { uploadImage };
