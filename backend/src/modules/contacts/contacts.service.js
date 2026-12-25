const prisma = require('../../config/prisma');
const ApiError = require('../../utils/ApiError');
const { parsePagination, buildPaginationMeta } = require('../../utils/pagination');
const { sanitizePlainText } = require('../../utils/sanitize');

const createContact = async (data) =>
  prisma.contact.create({
    data: {
      name: sanitizePlainText(data.name),
      email: data.email.toLowerCase(),
      phone: data.phone ? sanitizePlainText(data.phone) : null,
      subject: data.subject ? sanitizePlainText(data.subject) : null,
      message: sanitizePlainText(data.message),
      status: 'NEW',
      isRead: false,
    },
  });

const listContacts = async (query) => {
  const { page, limit, skip } = parsePagination(query, { page: 1, limit: 20, maxLimit: 100 });
  const where = {};

  if (query.status) where.status = query.status.toUpperCase();
  if (query.isRead === 'true') where.isRead = true;
  if (query.isRead === 'false') where.isRead = false;
  if (query.search) {
    where.OR = [
      { name: { contains: query.search, mode: 'insensitive' } },
      { email: { contains: query.search, mode: 'insensitive' } },
      { subject: { contains: query.search, mode: 'insensitive' } },
      { message: { contains: query.search, mode: 'insensitive' } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.contact.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take: limit }),
    prisma.contact.count({ where }),
  ]);

  return { items, pagination: buildPaginationMeta({ page, limit, total }) };
};

const getContactById = async (id) => {
  const contact = await prisma.contact.findUnique({ where: { id } });
  if (!contact) throw ApiError.notFound('Contact inquiry not found');
  return contact;
};

const updateContactStatus = async (id, data) => {
  const existing = await prisma.contact.findUnique({ where: { id } });
  if (!existing) throw ApiError.notFound('Contact inquiry not found');

  const updateData = {};
  if (data.status !== undefined) updateData.status = data.status;
  if (data.isRead !== undefined) updateData.isRead = data.isRead;
  if (data.status && data.status !== 'NEW' && data.isRead === undefined) {
    updateData.isRead = true;
  }
  if (data.notes !== undefined) updateData.notes = data.notes ? sanitizePlainText(data.notes) : null;

  return prisma.contact.update({ where: { id }, data: updateData });
};

const deleteContact = async (id) => {
  const existing = await prisma.contact.findUnique({ where: { id } });
  if (!existing) throw ApiError.notFound('Contact inquiry not found');
  await prisma.contact.delete({ where: { id } });
};

module.exports = {
  createContact,
  listContacts,
  getContactById,
  updateContactStatus,
  deleteContact,
};
