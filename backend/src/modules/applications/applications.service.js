const prisma = require('../../config/prisma');
const ApiError = require('../../utils/ApiError');
const { parsePagination, buildPaginationMeta } = require('../../utils/pagination');
const { sanitizePlainText } = require('../../utils/sanitize');

const submitApplication = async (data) => {
  const vacancy = await prisma.vacancy.findUnique({ where: { id: data.vacancyId } });
  if (!vacancy || !vacancy.isActive) {
    throw ApiError.badRequest('This vacancy is no longer accepting applications.');
  }
  if (vacancy.deadline && vacancy.deadline < new Date()) {
    throw ApiError.badRequest('The application deadline for this vacancy has passed.');
  }

  return prisma.jobApplication.create({
    data: {
      vacancyId: data.vacancyId,
      fullName: sanitizePlainText(data.fullName),
      email: data.email.toLowerCase(),
      phone: sanitizePlainText(data.phone),
      coverLetter: data.coverLetter ? sanitizePlainText(data.coverLetter) : null,
      resumeUrl: data.resumeUrl || null,
      status: 'PENDING',
    },
    include: { vacancy: { select: { id: true, title: true } } },
  });
};

const listApplications = async (query) => {
  const { page, limit, skip } = parsePagination(query, { page: 1, limit: 20, maxLimit: 100 });
  const where = {};

  if (query.vacancyId) where.vacancyId = query.vacancyId;
  if (query.status) where.status = query.status.toUpperCase();
  if (query.search) {
    where.OR = [
      { fullName: { contains: query.search, mode: 'insensitive' } },
      { email: { contains: query.search, mode: 'insensitive' } },
      { phone: { contains: query.search, mode: 'insensitive' } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.jobApplication.findMany({
      where,
      include: { vacancy: { select: { id: true, title: true, type: true, location: true } } },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.jobApplication.count({ where }),
  ]);

  return { items, pagination: buildPaginationMeta({ page, limit, total }) };
};

const updateApplicationStatus = async (id, data) => {
  const existing = await prisma.jobApplication.findUnique({ where: { id } });
  if (!existing) throw ApiError.notFound('Application not found');

  return prisma.jobApplication.update({
    where: { id },
    data: {
      status: data.status,
      ...(data.notes !== undefined ? { notes: data.notes ? sanitizePlainText(data.notes) : null } : {}),
    },
    include: { vacancy: { select: { id: true, title: true } } },
  });
};

const deleteApplication = async (id) => {
  const existing = await prisma.jobApplication.findUnique({ where: { id } });
  if (!existing) throw ApiError.notFound('Application not found');
  await prisma.jobApplication.delete({ where: { id } });
};

module.exports = { submitApplication, listApplications, updateApplicationStatus, deleteApplication };
