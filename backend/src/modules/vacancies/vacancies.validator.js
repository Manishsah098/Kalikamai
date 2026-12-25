const { z } = require('zod');

const employmentTypeEnum = z.enum(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP', 'VOLUNTEER']);

const createVacancySchema = z.object({
  title: z.string().trim().min(2, 'Title is required').max(200),
  description: z.string().trim().min(10, 'Description must be at least 10 characters'),
  requirements: z.string().trim().max(5000).optional().nullable(),
  location: z.string().trim().min(2).max(200).default('Kalikamai RM-02, Parsa'),
  type: employmentTypeEnum.default('FULL_TIME'),
  numOpenings: z.coerce.number().int().min(1).max(500).default(1),
  deadline: z.string().optional().nullable(),
  isActive: z.boolean().optional().default(true),
});

const updateVacancySchema = createVacancySchema.partial();

module.exports = { createVacancySchema, updateVacancySchema };
