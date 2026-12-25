const prisma = require('../../config/prisma');
const ApiError = require('../../utils/ApiError');
const { parsePagination, buildPaginationMeta } = require('../../utils/pagination');
const { sanitizePlainText } = require('../../utils/sanitize');
const { toCsv } = require('../../utils/csv');

const createVolunteer = async (data) =>
  prisma.volunteer.create({
    data: {
      name: sanitizePlainText(data.name),
      email: data.email.toLowerCase(),
      phone: sanitizePlainText(data.phone),
      address: data.address ? sanitizePlainText(data.address) : null,
      skills: data.skills ? sanitizePlainText(data.skills) : null,
      reason: sanitizePlainText(data.reason),
      status: 'PENDING',
    },
  });

const buildWhere = (query) => {
  const where = {};
  if (query.status) where.status = query.status.toUpperCase();
  if (query.search) {
    where.OR = [
      { name: { contains: query.search, mode: 'insensitive' } },
      { email: { contains: query.search, mode: 'insensitive' } },
      { phone: { contains: query.search, mode: 'insensitive' } },
      { skills: { contains: query.search, mode: 'insensitive' } },
    ];
  }
  return where;
};

const listVolunteers = async (query) => {
  const { page, limit, skip } = parsePagination(query, { page: 1, limit: 20, maxLimit: 100 });
  const where = buildWhere(query);

  const [items, total] = await Promise.all([
    prisma.volunteer.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take: limit }),
    prisma.volunteer.count({ where }),
  ]);

  return { items, pagination: buildPaginationMeta({ page, limit, total }) };
};

const getVolunteerById = async (id) => {
  const volunteer = await prisma.volunteer.findUnique({ where: { id } });
  if (!volunteer) throw ApiError.notFound('Volunteer application not found');
  return volunteer;
};

const updateVolunteerStatus = async (id, data) => {
  const existing = await prisma.volunteer.findUnique({ where: { id } });
  if (!existing) throw ApiError.notFound('Volunteer application not found');

  return prisma.volunteer.update({
    where: { id },
    data: {
      status: data.status,
      ...(data.notes !== undefined ? { notes: data.notes ? sanitizePlainText(data.notes) : null } : {}),
    },
  });
};

const deleteVolunteer = async (id) => {
  const existing = await prisma.volunteer.findUnique({ where: { id } });
  if (!existing) throw ApiError.notFound('Volunteer application not found');
  await prisma.volunteer.delete({ where: { id } });
};

const exportVolunteersCsv = async (query) => {
  const where = buildWhere(query);
  const rows = await prisma.volunteer.findMany({ where, orderBy: { createdAt: 'desc' } });
  return toCsv(rows, [
    { label: 'ID', key: 'id' },
    { label: 'Name', key: 'name' },
    { label: 'Email', key: 'email' },
    { label: 'Phone', key: 'phone' },
    { label: 'Address', key: 'address' },
    { label: 'Skills', key: 'skills' },
    { label: 'Status', key: 'status' },
    { label: 'Reason', key: 'reason' },
    { label: 'Notes', key: 'notes' },
    { label: 'Submitted At', value: (r) => (r.createdAt ? new Date(r.createdAt).toISOString() : '') },
  ]);
};

module.exports = {
  createVolunteer,
  listVolunteers,
  getVolunteerById,
  updateVolunteerStatus,
  deleteVolunteer,
  exportVolunteersCsv,
};
