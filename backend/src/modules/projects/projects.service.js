const prisma = require('../../config/prisma');
const ApiError = require('../../utils/ApiError');
const { parsePagination, buildPaginationMeta, parseSort } = require('../../utils/pagination');
const { makeUniqueSlug, slugify } = require('../../utils/slug');
const { sanitizeRichHtml, sanitizePlainText } = require('../../utils/sanitize');

const projectInclude = {
  category: { select: { id: true, name: true, slug: true, color: true } },
  author: { select: { id: true, fullName: true } },
  coverMedia: { select: { id: true, url: true, altText: true } },
};

const toDateOrNull = (val) => {
  if (!val) return null;
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? null : d;
};

const listProjects = async (query, isAdmin = false) => {
  const { page, limit, skip } = parsePagination(query, { page: 1, limit: 12, maxLimit: 100 });
  const orderBy = parseSort(query, ['createdAt', 'title', 'startDate', 'beneficiaries'], 'createdAt', 'desc');

  const where = {};
  if (!isAdmin) {
    where.status = 'PUBLISHED';
  } else if (query.status && ['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(query.status.toUpperCase())) {
    where.status = query.status.toUpperCase();
  }

  if (query.projectStatus && ['PLANNED', 'ONGOING', 'COMPLETED', 'ON_HOLD'].includes(query.projectStatus.toUpperCase())) {
    where.projectStatus = query.projectStatus.toUpperCase();
  }
  if (query.categoryId) where.categoryId = query.categoryId;
  if (query.featured === 'true') where.isFeatured = true;
  if (query.search) {
    where.OR = [
      { title: { contains: query.search, mode: 'insensitive' } },
      { summary: { contains: query.search, mode: 'insensitive' } },
      { description: { contains: query.search, mode: 'insensitive' } },
      { location: { contains: query.search, mode: 'insensitive' } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.project.findMany({ where, include: projectInclude, orderBy, skip, take: limit }),
    prisma.project.count({ where }),
  ]);

  return { items, pagination: buildPaginationMeta({ page, limit, total }) };
};

const getProjectByIdOrSlug = async (idOrSlug, isAdmin = false) => {
  const project = await prisma.project.findFirst({
    where: { OR: [{ id: idOrSlug }, { slug: idOrSlug }] },
    include: projectInclude,
  });
  if (!project) throw ApiError.notFound('Project not found');
  if (!isAdmin && project.status !== 'PUBLISHED') throw ApiError.notFound('Project not found');
  return project;
};

const createProject = async (data, authorId) => {
  const baseSlug = slugify(data.title);
  const existing = await prisma.project.findUnique({ where: { slug: baseSlug } });
  const slug = existing ? makeUniqueSlug(data.title) : baseSlug;

  return prisma.project.create({
    data: {
      title: sanitizePlainText(data.title),
      slug,
      summary: data.summary ? sanitizePlainText(data.summary) : null,
      description: sanitizeRichHtml(data.description),
      imageUrl: data.imageUrl || null,
      coverMediaId: data.coverMediaId || null,
      location: data.location ? sanitizePlainText(data.location) : null,
      beneficiaries: data.beneficiaries ?? null,
      startDate: toDateOrNull(data.startDate),
      endDate: toDateOrNull(data.endDate),
      projectStatus: data.projectStatus || 'ONGOING',
      status: data.status || 'PUBLISHED',
      isFeatured: Boolean(data.isFeatured),
      categoryId: data.categoryId || null,
      authorId: authorId || null,
    },
    include: projectInclude,
  });
};

const updateProject = async (id, data) => {
  const existing = await prisma.project.findUnique({ where: { id } });
  if (!existing) throw ApiError.notFound('Project not found');

  const updateData = {};
  if (data.title !== undefined) updateData.title = sanitizePlainText(data.title);
  if (data.summary !== undefined) updateData.summary = data.summary ? sanitizePlainText(data.summary) : null;
  if (data.description !== undefined) updateData.description = sanitizeRichHtml(data.description);
  if (data.imageUrl !== undefined) updateData.imageUrl = data.imageUrl || null;
  if (data.coverMediaId !== undefined) updateData.coverMediaId = data.coverMediaId || null;
  if (data.location !== undefined) updateData.location = data.location ? sanitizePlainText(data.location) : null;
  if (data.beneficiaries !== undefined) updateData.beneficiaries = data.beneficiaries ?? null;
  if (data.startDate !== undefined) updateData.startDate = toDateOrNull(data.startDate);
  if (data.endDate !== undefined) updateData.endDate = toDateOrNull(data.endDate);
  if (data.projectStatus !== undefined) updateData.projectStatus = data.projectStatus;
  if (data.status !== undefined) updateData.status = data.status;
  if (data.isFeatured !== undefined) updateData.isFeatured = Boolean(data.isFeatured);
  if (data.categoryId !== undefined) updateData.categoryId = data.categoryId || null;

  return prisma.project.update({ where: { id }, data: updateData, include: projectInclude });
};

const deleteProject = async (id) => {
  const existing = await prisma.project.findUnique({ where: { id } });
  if (!existing) throw ApiError.notFound('Project not found');
  await prisma.project.delete({ where: { id } });
};

module.exports = {
  listProjects,
  getProjectByIdOrSlug,
  createProject,
  updateProject,
  deleteProject,
};
