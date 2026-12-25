const express = require('express');
const { z } = require('zod');
const prisma = require('../../config/prisma');
const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');
const validate = require('../../middleware/validate');
const { requireAuth, requirePermission } = require('../../middleware/auth');
const { PERMISSIONS } = require('../../config/constants');
const { slugify } = require('../../utils/slug');
const { sanitizePlainText } = require('../../utils/sanitize');

const router = express.Router();

const categorySchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(400).optional().nullable(),
  color: z.string().trim().max(20).optional().nullable(),
});

const departmentSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(400).optional().nullable(),
  displayOrder: z.coerce.number().int().min(0).default(0),
});

router.get(
  '/categories',
  asyncHandler(async (req, res) => {
    const categories = await prisma.category.findMany({ orderBy: { name: 'asc' } });
    return ApiResponse.success(res, categories, 'Categories retrieved');
  })
);

router.post(
  '/categories',
  requireAuth,
  requirePermission(PERMISSIONS.POSTS_WRITE),
  validate(categorySchema),
  asyncHandler(async (req, res) => {
    const created = await prisma.category.create({
      data: {
        name: sanitizePlainText(req.body.name),
        slug: slugify(req.body.name),
        description: req.body.description ? sanitizePlainText(req.body.description) : null,
        color: req.body.color || '#0EA5E9',
      },
    });
    return ApiResponse.created(res, created, 'Category created');
  })
);

router.get(
  '/departments',
  asyncHandler(async (req, res) => {
    const departments = await prisma.department.findMany({
      include: { _count: { select: { members: true } } },
      orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
    });
    return ApiResponse.success(res, departments, 'Departments retrieved');
  })
);

router.post(
  '/departments',
  requireAuth,
  requirePermission(PERMISSIONS.MEMBERS_WRITE),
  validate(departmentSchema),
  asyncHandler(async (req, res) => {
    const created = await prisma.department.create({
      data: {
        name: sanitizePlainText(req.body.name),
        slug: slugify(req.body.name),
        description: req.body.description ? sanitizePlainText(req.body.description) : null,
        displayOrder: req.body.displayOrder || 0,
      },
    });
    return ApiResponse.created(res, created, 'Department created');
  })
);

router.get(
  '/public-stats',
  asyncHandler(async (req, res) => {
    const [postsCount, projectsCount, membersCount, activeVacanciesCount] = await Promise.all([
      prisma.post.count({ where: { status: 'PUBLISHED' } }),
      prisma.project.count({ where: { status: 'PUBLISHED' } }),
      prisma.member.count({ where: { isActive: true } }),
      prisma.vacancy.count({ where: { isActive: true } }),
    ]);
    return ApiResponse.success(
      res,
      {
        experienceYears: 2,
        programsAndProjects: Math.max(projectsCount + postsCount, 10),
        districtReaches: 6,
        awardsAndAccreditations: 5,
        membersCount,
        activeVacanciesCount,
      },
      'Public statistics retrieved'
    );
  })
);

module.exports = router;
