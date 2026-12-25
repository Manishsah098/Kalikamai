const { z } = require('zod');
const { emailSchema, optionalUrl } = require('../../validators/common');

const applicationStatusEnum = z.enum([
  'PENDING',
  'REVIEWING',
  'SHORTLISTED',
  'INTERVIEWED',
  'ACCEPTED',
  'REJECTED',
]);

const createApplicationSchema = z.object({
  vacancyId: z.string().trim().min(1, 'Vacancy is required'),
  fullName: z.string().trim().min(2, 'Full name is required').max(150),
  email: emailSchema,
  phone: z.string().trim().min(7, 'Phone number is required').max(30),
  coverLetter: z.string().trim().max(5000).optional().nullable(),
  resumeUrl: optionalUrl,
});

const updateApplicationStatusSchema = z.object({
  status: applicationStatusEnum,
  notes: z.string().trim().max(2000).optional().nullable(),
});

module.exports = { createApplicationSchema, updateApplicationStatusSchema };
