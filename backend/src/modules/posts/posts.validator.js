const { z } = require('zod');
const { optionalUrl } = require('../../validators/common');

const postTypeEnum = z.enum(['NEWS', 'PROJECT', 'IMPACT', 'WORK']);
const publishStatusEnum = z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']);

const createPostSchema = z.object({
  title: z.string().trim().min(2, 'Title is required').max(250),
  subtitle: z.string().trim().max(500).optional().nullable(),
  content: z.string().min(10, 'Content must be at least 10 characters'),
  imageUrl: optionalUrl,
  coverMediaId: z.string().trim().optional().nullable(),
  icon: z.string().trim().max(100).optional().nullable(),
  type: postTypeEnum.default('NEWS'),
  status: publishStatusEnum.default('PUBLISHED'),
  isFeatured: z.boolean().optional().default(false),
  location: z.string().trim().max(200).optional().nullable(),
  eventDate: z.string().trim().max(100).optional().nullable(),
  categoryId: z.string().trim().optional().nullable(),
});

const updatePostSchema = createPostSchema.partial();

const updatePostStatusSchema = z.object({
  status: publishStatusEnum,
});

module.exports = { createPostSchema, updatePostSchema, updatePostStatusSchema };
