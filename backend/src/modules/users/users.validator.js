const { z } = require('zod');
const { emailSchema, passwordSchema } = require('../../validators/common');

const createUserSchema = z.object({
  email: emailSchema,
  fullName: z.string().trim().min(2, 'Full name is required').max(120),
  password: passwordSchema,
  roleId: z.string().trim().min(1, 'Role is required'),
  isActive: z.boolean().optional().default(true),
});

const updateUserSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  roleId: z.string().trim().min(1).optional(),
  isActive: z.boolean().optional(),
  password: passwordSchema.optional(),
});

const updateRolePermissionsSchema = z.object({
  permissionIds: z.array(z.string().trim().min(1)),
});

module.exports = { createUserSchema, updateUserSchema, updateRolePermissionsSchema };
