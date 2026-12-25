const prisma = require('../../config/prisma');
const { parsePagination, buildPaginationMeta } = require('../../utils/pagination');

const getDashboardStats = async () => {
  const [
    totalPosts,
    publishedPosts,
    draftPosts,
    totalProjects,
    ongoingProjects,
    completedProjects,
    totalMembers,
    activeVacancies,
    totalApplications,
    totalVolunteers,
    pendingVolunteers,
    totalContacts,
    unreadContacts,
    totalMedia,
    postsByTypeRaw,
    projectsByStatusRaw,
    volunteersByStatusRaw,
  ] = await Promise.all([
    prisma.post.count(),
    prisma.post.count({ where: { status: 'PUBLISHED' } }),
    prisma.post.count({ where: { status: 'DRAFT' } }),
    prisma.project.count(),
    prisma.project.count({ where: { projectStatus: 'ONGOING' } }),
    prisma.project.count({ where: { projectStatus: 'COMPLETED' } }),
    prisma.member.count({ where: { isActive: true } }),
    prisma.vacancy.count({ where: { isActive: true } }),
    prisma.jobApplication.count(),
    prisma.volunteer.count(),
    prisma.volunteer.count({ where: { status: 'PENDING' } }),
    prisma.contact.count(),
    prisma.contact.count({ where: { isRead: false } }),
    prisma.media.count(),
    prisma.post.groupBy({ by: ['type'], _count: { id: true } }),
    prisma.project.groupBy({ by: ['projectStatus'], _count: { id: true } }),
    prisma.volunteer.groupBy({ by: ['status'], _count: { id: true } }),
  ]);

  return {
    totals: {
      totalPosts,
      publishedPosts,
      draftPosts,
      totalProjects,
      ongoingProjects,
      completedProjects,
      totalMembers,
      activeVacancies,
      totalApplications,
      totalVolunteers,
      pendingVolunteers,
      totalContacts,
      unreadContacts,
      totalMedia,
    },
    charts: {
      postsByType: postsByTypeRaw.map((r) => ({ name: r.type, count: r._count.id })),
      projectsByStatus: projectsByStatusRaw.map((r) => ({ name: r.projectStatus, count: r._count.id })),
      volunteersByStatus: volunteersByStatusRaw.map((r) => ({ name: r.status, count: r._count.id })),
    },
  };
};

const getRecentActivity = async () => {
  const [recentAuditLogs, recentVolunteers, recentContacts, recentApplications, recentPosts] =
    await Promise.all([
      prisma.auditLog.findMany({
        take: 12,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { id: true, fullName: true, email: true } } },
      }),
      prisma.volunteer.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: { id: true, name: true, email: true, status: true, createdAt: true },
      }),
      prisma.contact.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: { id: true, name: true, email: true, subject: true, isRead: true, status: true, createdAt: true },
      }),
      prisma.jobApplication.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { vacancy: { select: { title: true } } },
      }),
      prisma.post.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: { id: true, title: true, type: true, status: true, createdAt: true },
      }),
    ]);

  return {
    auditLogs: recentAuditLogs,
    latestVolunteers: recentVolunteers,
    latestContacts: recentContacts,
    latestApplications: recentApplications,
    latestPosts: recentPosts,
  };
};

const listAuditLogs = async (query) => {
  const { page, limit, skip } = parsePagination(query, { page: 1, limit: 25, maxLimit: 100 });
  const where = {};
  if (query.entity) where.entity = query.entity;
  if (query.action) where.action = { contains: query.action, mode: 'insensitive' };

  const [items, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      include: { user: { select: { id: true, fullName: true, email: true } } },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.auditLog.count({ where }),
  ]);

  return { items, pagination: buildPaginationMeta({ page, limit, total }) };
};

module.exports = { getDashboardStats, getRecentActivity, listAuditLogs };
