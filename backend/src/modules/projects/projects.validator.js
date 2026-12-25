const { z } = require('zod');
const { optionalUrl } = require('../../validators/common');

const projectStatusEnum = z.enum(['PLANNED', 'ONGOING', 'COMPLETED', 'ON_HOLD']);
const publishStatusEnum = z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']);

const createProjectSchema = z.object({
  title: z.string().trim().min(2, 'Title is required').max(250),
  summary: z.string().trim().max(500).optional().nullable(),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  imageUrl: optionalUrl,
  coverMediaId: z.string().trim().optional().nullable(),
  location: z.string().trim().max(200).optional().nullable(),
  beneficiaries: z.coerce.number().int().min(0).optional().nullable(),
  startDate: z.string().optional().nullable(),
  endDate: z.string().optional().nullable(),
  projectStatus: projectStatusEnum.default('ONGOING'),
  status: publishStatusEnum.default('PUBLISHED'),
  isFeatured: z.boolean().optional().default(false),
  categoryId: z.string().trim().optional().nullable(),
});

const updateProjectSchema = createProjectSchema.partial();

module.exports = { createProjectSchema, updateProjectSchema };
