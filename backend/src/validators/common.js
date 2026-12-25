const { z } = require('zod');

const optionalUrl = z
  .string()
  .trim()
  .optional()
  .nullable()
  .transform((val) => (val === '' ? null : val))
  .refine(
    (val) => {
      if (!val) return true;
      if (val.startsWith('/') || val.startsWith('assets/') || val.startsWith('uploads/')) return true;
      try {
        const parsed = new URL(val);
        return ['http:', 'https:', 'mailto:'].includes(parsed.protocol);
      } catch {
        return false;
      }
    },
    { message: 'Must be a valid URL (http, https, mailto) or relative asset path' }
  );

const emailSchema = z.string().trim().toLowerCase().email('Please provide a valid email address');

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters long')
  .max(128, 'Password must be at most 128 characters long')
  .regex(/[A-Z]/, 'Password must include at least one uppercase letter')
  .regex(/[a-z]/, 'Password must include at least one lowercase letter')
  .regex(/[0-9]/, 'Password must include at least one number');

const idParamSchema = z.object({
  id: z.string().trim().min(1, 'ID is required'),
});

const paginationQuerySchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  search: z.string().trim().max(200).optional(),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
});

module.exports = {
  optionalUrl,
  emailSchema,
  passwordSchema,
  idParamSchema,
  paginationQuerySchema,
};
