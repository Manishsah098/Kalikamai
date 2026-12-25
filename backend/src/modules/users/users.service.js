const bcrypt = require('bcryptjs');
const prisma = require('../../config/prisma');
const ApiError = require('../../utils/ApiError');
const { parsePagination, buildPaginationMeta, parseSort } = require('../../utils/pagination');
const { sanitizePlainText } = require('../../utils/sanitize');

const safeUserSelect = {
  id: true,
  email: true,
  fullName: true,
  isActive: true,
  lastLoginAt: true,
  createdAt: true,
  updatedAt: true,
  role: {
    select: {
      id: true,
      name: true,
      label: true,
      description: true,
    },
  },
};

const listUsers = async (query) => {
  const { page, limit, skip } = parsePagination(query);
  const orderBy = parseSort(query, ['createdAt', 'fullName', 'email', 'lastLoginAt'], 'createdAt', 'desc');
  const where = {};

  if (query.search) {
    where.OR = [
      { fullName: { contains: query.search, mode: 'insensitive' } },
      { email: { contains: query.search, mode: 'insensitive' } },
    ];
  }
  if (query.roleId) where.roleId = query.roleId;
  if (query.isActive === 'true') where.isActive = true;
  if (query.isActive === 'false') where.isActive = false;

  const [items, total] = await Promise.all([
    prisma.user.findMany({ where, select: safeUserSelect, orderBy, skip, take: limit }),
    prisma.user.count({ where }),
  ]);

  return { items, pagination: buildPaginationMeta({ page, limit, total }) };
};

const createUser = async (data) => {
  const existing = await prisma.user.findUnique({ where: { email: data.email.toLowerCase() } });
  if (existing) throw ApiError.conflict('An account with this email already exists');

  const role = await prisma.role.findUnique({ where: { id: data.roleId } });
  if (!role) throw ApiError.badRequest('Selected role does not exist');

  const passwordHash = await bcrypt.hash(data.password, 12);
  return prisma.user.create({
    data: {
      email: data.email.toLowerCase(),
      fullName: sanitizePlainText(data.fullName),
      passwordHash,
      roleId: data.roleId,
      isActive: data.isActive ?? true,
    },
    select: safeUserSelect,
  });
};

const updateUser = async (id, data, actorId) => {
  const target = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!target) throw ApiError.notFound('User not found');

  if (id === actorId && data.isActive === false) {
    throw ApiError.badRequest('You cannot disable your own account');
  }

  const updateData = {};
  if (data.fullName !== undefined) updateData.fullName = sanitizePlainText(data.fullName);
  if (data.roleId !== undefined) {
    const role = await prisma.role.findUnique({ where: { id: data.roleId } });
    if (!role) throw ApiError.badRequest('Selected role does not exist');
    updateData.roleId = data.roleId;
  }
  if (data.isActive !== undefined) updateData.isActive = data.isActive;
  if (data.password) {
    updateData.passwordHash = await bcrypt.hash(data.password, 12);
    updateData.passwordChangedAt = new Date();
  }

  const updated = await prisma.user.update({ where: { id }, data: updateData, select: safeUserSelect });
  if (data.isActive === false || data.password) {
    await prisma.session.deleteMany({ where: { userId: id } });
  }
  return updated;
};

const deleteUser = async (id, actorId) => {
  if (id === actorId) throw ApiError.badRequest('You cannot delete your own account');
  const target = await prisma.user.findUnique({ where: { id } });
  if (!target) throw ApiError.notFound('User not found');
  await prisma.user.delete({ where: { id } });
};

const listRoles = async () =>
  prisma.role.findMany({
    include: {
      permissions: { include: { permission: true } },
      _count: { select: { users: true } },
    },
    orderBy: { name: 'asc' },
  });

const listPermissions = async () =>
  prisma.permission.findMany({ orderBy: [{ module: 'asc' }, { key: 'asc' }] });

const updateRolePermissions = async (roleId, permissionIds) => {
  const role = await prisma.role.findUnique({ where: { id: roleId } });
  if (!role) throw ApiError.notFound('Role not found');
  if (role.name === 'SUPER_ADMIN') {
    throw ApiError.badRequest('SUPER_ADMIN permissions cannot be modified');
  }

  await prisma.$transaction([
    prisma.rolePermission.deleteMany({ where: { roleId } }),
    ...permissionIds.map((permissionId) =>
      prisma.rolePermission.create({ data: { roleId, permissionId } })
    ),
  ]);

  return prisma.role.findUnique({
    where: { id: roleId },
    include: { permissions: { include: { permission: true } } },
  });
};

module.exports = {
  listUsers,
  createUser,
  updateUser,
  deleteUser,
  listRoles,
  listPermissions,
  updateRolePermissions,
};
