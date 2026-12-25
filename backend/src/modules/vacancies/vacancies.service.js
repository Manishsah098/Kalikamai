const prisma = require('../../config/prisma');
const ApiError = require('../../utils/ApiError');
const { parsePagination, buildPaginationMeta } = require('../../utils/pagination');
const { makeUniqueSlug, slugify } = require('../../utils/slug');
const { sanitizePlainText } = require('../../utils/sanitize');

const toDateOrNull = (val) => {
  if (!val) return null;
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? null : d;
};

const listVacancies = async (query, isAdmin = false) => {
  const { page, limit, skip } = parsePagination(query, { page: 1, limit: 20, maxLimit: 100 });
  const where = {};

  if (!isAdmin) {
    where.isActive = true;
  } else if (query.isActive === 'true') {
    where.isActive = true;
  } else if (query.isActive === 'false') {
    where.isActive = false;
  }

  if (query.type) where.type = query.type.toUpperCase();
  if (query.search) {
    where.OR = [
      { title: { contains: query.search, mode: 'insensitive' } },
      { description: { contains: query.search, mode: 'insensitive' } },
      { location: { contains: query.search, mode: 'insensitive' } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.vacancy.findMany({
      where,
      include: { _count: { select: { applications: true } } },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.vacancy.count({ where }),
  ]);

  return { items, pagination: buildPaginationMeta({ page, limit, total }) };
};

const getVacancyById = async (id, isAdmin = false) => {
  const vacancy = await prisma.vacancy.findFirst({
    where: { OR: [{ id }, { slug: id }] },
    include: { _count: { select: { applications: true } } },
  });
  if (!vacancy || (!isAdmin && !vacancy.isActive)) throw ApiError.notFound('Vacancy not found');
  return vacancy;
};

const createVacancy = async (data) => {
  const baseSlug = slugify(data.title);
  const existing = await prisma.vacancy.findUnique({ where: { slug: baseSlug } });
  const slug = existing ? makeUniqueSlug(data.title) : baseSlug;

  return prisma.vacancy.create({
    data: {
      title: sanitizePlainText(data.title),
      slug,
      description: sanitizePlainText(data.description),
      requirements: data.requirements ? sanitizePlainText(data.requirements) : null,
      location: sanitizePlainText(data.location || 'Kalikamai RM-02, Parsa'),
      type: data.type || 'FULL_TIME',
      numOpenings: data.numOpenings || 1,
      deadline: toDateOrNull(data.deadline),
      isActive: data.isActive ?? true,
    },
  });
};

const updateVacancy = async (id, data) => {
  const existing = await prisma.vacancy.findUnique({ where: { id } });
  if (!existing) throw ApiError.notFound('Vacancy not found');

  const updateData = {};
  if (data.title !== undefined) updateData.title = sanitizePlainText(data.title);
  if (data.description !== undefined) updateData.description = sanitizePlainText(data.description);
  if (data.requirements !== undefined) updateData.requirements = data.requirements ? sanitizePlainText(data.requirements) : null;
  if (data.location !== undefined) updateData.location = sanitizePlainText(data.location);
  if (data.type !== undefined) updateData.type = data.type;
  if (data.numOpenings !== undefined) updateData.numOpenings = data.numOpenings;
  if (data.deadline !== undefined) updateData.deadline = toDateOrNull(data.deadline);
  if (data.isActive !== undefined) updateData.isActive = Boolean(data.isActive);

  return prisma.vacancy.update({ where: { id }, data: updateData });
};

const deleteVacancy = async (id) => {
  const existing = await prisma.vacancy.findUnique({ where: { id } });
  if (!existing) throw ApiError.notFound('Vacancy not found');
  await prisma.vacancy.delete({ where: { id } });
};

module.exports = { listVacancies, getVacancyById, createVacancy, updateVacancy, deleteVacancy };
