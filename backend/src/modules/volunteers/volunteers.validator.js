const { z } = require('zod');
const { emailSchema } = require('../../validators/common');

const volunteerStatusEnum = z.enum([
  'PENDING',
  'CONTACTED',
  'APPROVED',
  'ACTIVE',
  'INACTIVE',
  'REJECTED',
]);

const createVolunteerSchema = z.object({
  name: z.string().trim().min(2, 'Full name is required').max(150),
  email: emailSchema,
  phone: z.string().trim().min(7, 'Phone number is required').max(30),
  address: z.string().trim().max(250).optional().nullable(),
  skills: z.string().trim().max(500).optional().nullable(),
  reason: z.string().trim().min(5, 'Please tell us why you want to join').max(2000),
});

const updateVolunteerStatusSchema = z.object({
  status: volunteerStatusEnum,
  notes: z.string().trim().max(2000).optional().nullable(),
});

module.exports = { createVolunteerSchema, updateVolunteerStatusSchema };
