const prisma = require('../../config/prisma');
const ApiError = require('../../utils/ApiError');
const { parsePagination, buildPaginationMeta } = require('../../utils/pagination');
const { sanitizePlainText } = require('../../utils/sanitize');

const memberInclude = {
  department: { select: { id: true, name: true, slug: true } },
  photoMedia: { select: { id: true, url: true, altText: true } },
};

const listMembers = async (query, isAdmin = false) => {
  const { page, limit, skip } = parsePagination(query, { page: 1, limit: 50, maxLimit: 100 });
  const where = {};

  if (!isAdmin) where.isActive = true;
  if (query.leadership === 'true') where.isLeadership = true;
  if (query.departmentId) where.departmentId = query.departmentId;
  if (query.search) {
    where.OR = [
      { name: { contains: query.search, mode: 'insensitive' } },
      { role: { contains: query.search, mode: 'insensitive' } },
      { qualification: { contains: query.search, mode: 'insensitive' } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.member.findMany({
      where,
      include: memberInclude,
      orderBy: [{ displayOrder: 'asc' }, { name: 'asc' }],
      skip,
      take: limit,
    }),
    prisma.member.count({ where }),
  ]);

  return { items, pagination: buildPaginationMeta({ page, limit, total }) };
};

const getMemberById = async (id, isAdmin = false) => {
  const member = await prisma.member.findUnique({ where: { id }, include: memberInclude });
  if (!member || (!isAdmin && !member.isActive)) throw ApiError.notFound('Member not found');
  return member;
};

const createMember = async (data) =>
  prisma.member.create({
    data: {
      name: sanitizePlainText(data.name),
      role: sanitizePlainText(data.role),
      qualification: data.qualification ? sanitizePlainText(data.qualification) : null,
      bio: data.bio ? sanitizePlainText(data.bio) : null,
      departmentId: data.departmentId || null,
      email: data.email || null,
      phone: data.phone ? sanitizePlainText(data.phone) : null,
      imageUrl: data.imageUrl || null,
      photoMediaId: data.photoMediaId || null,
      facebookUrl: data.facebookUrl || null,
      twitterUrl: data.twitterUrl || null,
      googleUrl: data.googleUrl || null,
      linkedinUrl: data.linkedinUrl || null,
      isLeadership: Boolean(data.isLeadership),
      isActive: data.isActive ?? true,
      displayOrder: data.displayOrder ?? 0,
    },
    include: memberInclude,
  });

const updateMember = async (id, data) => {
  const existing = await prisma.member.findUnique({ where: { id } });
  if (!existing) throw ApiError.notFound('Member not found');

  const updateData = {};
  if (data.name !== undefined) updateData.name = sanitizePlainText(data.name);
  if (data.role !== undefined) updateData.role = sanitizePlainText(data.role);
  if (data.qualification !== undefined) updateData.qualification = data.qualification ? sanitizePlainText(data.qualification) : null;
  if (data.bio !== undefined) updateData.bio = data.bio ? sanitizePlainText(data.bio) : null;
  if (data.departmentId !== undefined) updateData.departmentId = data.departmentId || null;
  if (data.email !== undefined) updateData.email = data.email || null;
  if (data.phone !== undefined) updateData.phone = data.phone ? sanitizePlainText(data.phone) : null;
  if (data.imageUrl !== undefined) updateData.imageUrl = data.imageUrl || null;
  if (data.photoMediaId !== undefined) updateData.photoMediaId = data.photoMediaId || null;
  if (data.facebookUrl !== undefined) updateData.facebookUrl = data.facebookUrl || null;
  if (data.twitterUrl !== undefined) updateData.twitterUrl = data.twitterUrl || null;
  if (data.googleUrl !== undefined) updateData.googleUrl = data.googleUrl || null;
  if (data.linkedinUrl !== undefined) updateData.linkedinUrl = data.linkedinUrl || null;
  if (data.isLeadership !== undefined) updateData.isLeadership = Boolean(data.isLeadership);
  if (data.isActive !== undefined) updateData.isActive = Boolean(data.isActive);
  if (data.displayOrder !== undefined) updateData.displayOrder = data.displayOrder;

  return prisma.member.update({ where: { id }, data: updateData, include: memberInclude });
};

const deleteMember = async (id) => {
  const existing = await prisma.member.findUnique({ where: { id } });
  if (!existing) throw ApiError.notFound('Member not found');
  await prisma.member.delete({ where: { id } });
};

module.exports = { listMembers, getMemberById, createMember, updateMember, deleteMember };
