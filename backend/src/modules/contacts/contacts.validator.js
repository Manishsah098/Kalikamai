const { z } = require('zod');
const { emailSchema } = require('../../validators/common');

const contactStatusEnum = z.enum(['NEW', 'READ', 'REPLIED', 'RESOLVED', 'ARCHIVED']);

const createContactSchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(150),
  email: emailSchema,
  phone: z.string().trim().max(30).optional().nullable(),
  subject: z.string().trim().max(200).optional().nullable(),
  message: z.string().trim().min(5, 'Message must be at least 5 characters').max(4000),
});

const updateContactStatusSchema = z.object({
  status: contactStatusEnum.optional(),
  isRead: z.boolean().optional(),
  notes: z.string().trim().max(2000).optional().nullable(),
});

module.exports = { createContactSchema, updateContactStatusSchema };
