const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const prisma = require('../../config/prisma');
const env = require('../../config/env');
const ApiError = require('../../utils/ApiError');
const { parsePagination, buildPaginationMeta } = require('../../utils/pagination');
const { sanitizePlainText } = require('../../utils/sanitize');
const {
  isCloudinaryConfigured,
  uploadBufferToCloudinary,
  deleteFromCloudinary,
} = require('../../config/cloudinary');

const uploadDir = path.resolve(__dirname, '../../../', env.localUploadDir);

const MIME_EXT_MAP = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

const uploadMedia = async ({ file, altText, folder = 'general', uploadedById }) => {
  if (!file) throw ApiError.badRequest('No image file provided');

  const safeFolder = String(folder || 'general').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) || 'general';
  const ext = MIME_EXT_MAP[file.mimetype] || '.bin';
  const uniqueName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;

  let url;
  let publicId = null;
  let provider = 'local';
  let width = null;
  let height = null;

  if (isCloudinaryConfigured) {
    const uploaded = await uploadBufferToCloudinary(file.buffer, {
      folder: `${env.cloudinary.folder}/${safeFolder}`,
      public_id: uniqueName.replace(/\.[^.]+$/, ''),
    });
    url = uploaded.secure_url;
    publicId = uploaded.public_id;
    provider = 'cloudinary';
    width = uploaded.width || null;
    height = uploaded.height || null;
  } else {
    const targetDir = path.join(uploadDir, safeFolder);
    fs.mkdirSync(targetDir, { recursive: true });
    fs.writeFileSync(path.join(targetDir, uniqueName), file.buffer);
    url = `/uploads/${safeFolder}/${uniqueName}`;
  }

  return prisma.media.create({
    data: {
      filename: uniqueName,
      originalName: sanitizePlainText(file.originalname).slice(0, 200),
      url,
      publicId,
      provider,
      mimeType: file.mimetype,
      sizeBytes: file.size,
      width,
      height,
      altText: altText ? sanitizePlainText(altText) : null,
      folder: safeFolder,
      uploadedById: uploadedById || null,
    },
  });
};

const listMedia = async (query) => {
  const { page, limit, skip } = parsePagination(query, { page: 1, limit: 24, maxLimit: 100 });
  const where = {};

  if (query.folder) where.folder = query.folder;
  if (query.provider) where.provider = query.provider;
  if (query.search) {
    where.OR = [
      { originalName: { contains: query.search, mode: 'insensitive' } },
      { altText: { contains: query.search, mode: 'insensitive' } },
      { filename: { contains: query.search, mode: 'insensitive' } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.media.findMany({
      where,
      include: { uploadedBy: { select: { id: true, fullName: true } } },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.media.count({ where }),
  ]);

  return { items, pagination: buildPaginationMeta({ page, limit, total }) };
};

const deleteMedia = async (id) => {
  const media = await prisma.media.findUnique({ where: { id } });
  if (!media) throw ApiError.notFound('Media file not found');

  if (media.provider === 'cloudinary' && media.publicId) {
    await deleteFromCloudinary(media.publicId).catch(() => {});
  } else if (media.provider === 'local' && media.url.startsWith('/uploads/')) {
    const filePath = path.resolve(uploadDir, media.url.replace(/^\/uploads\//, ''));
    if (filePath.startsWith(uploadDir) && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }

  await prisma.media.delete({ where: { id } });
};

module.exports = { uploadMedia, listMedia, deleteMedia };
