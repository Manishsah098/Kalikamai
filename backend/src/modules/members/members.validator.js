const { z } = require('zod');
const { optionalUrl } = require('../../validators/common');

const createMemberSchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(150),
  role: z.string().trim().min(2, 'Designation / role is required').max(150),
  qualification: z.string().trim().max(150).optional().nullable(),
  bio: z.string().trim().max(2000).optional().nullable(),
  departmentId: z.string().trim().optional().nullable(),
  email: z
    .string()
    .trim()
    .optional()
    .nullable()
    .transform((v) => (v === '' ? null : v))
    .refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), { message: 'Invalid email address' }),
  phone: z.string().trim().max(40).optional().nullable(),
  imageUrl: optionalUrl,
  photoMediaId: z.string().trim().optional().nullable(),
  facebookUrl: optionalUrl,
  twitterUrl: optionalUrl,
  googleUrl: optionalUrl,
  linkedinUrl: optionalUrl,
  isLeadership: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
  displayOrder: z.coerce.number().int().min(0).default(0),
});

const updateMemberSchema = createMemberSchema.partial();

module.exports = { createMemberSchema, updateMemberSchema };
