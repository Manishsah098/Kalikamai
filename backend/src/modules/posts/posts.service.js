const prisma = require('../../config/prisma');
const ApiError = require('../../utils/ApiError');
const { parsePagination, buildPaginationMeta, parseSort } = require('../../utils/pagination');
const { makeUniqueSlug, slugify } = require('../../utils/slug');
const { sanitizeRichHtml, sanitizePlainText } = require('../../utils/sanitize');

const postInclude = {
  category: { select: { id: true, name: true, slug: true, color: true } },
  author: { select: { id: true, fullName: true } },
  coverMedia: { select: { id: true, url: true, altText: true } },
};

const listPosts = async (query, isAdmin = false) => {
  const { page, limit, skip } = parsePagination(query, { page: 1, limit: 12, maxLimit: 100 });
  const orderBy = parseSort(query, ['createdAt', 'publishedAt', 'title', 'viewCount'], 'createdAt', 'desc');

  const where = {};
  if (!isAdmin) {
    where.status = 'PUBLISHED';
  } else if (query.status && ['DRAFT', 'PUBLISHED', 'ARCHIVED'].includes(query.status.toUpperCase())) {
    where.status = query.status.toUpperCase();
  }

  if (query.type) {
    const types = String(query.type)
      .split(',')
      .map((t) => t.trim().toUpperCase())
      .filter((t) => ['NEWS', 'PROJECT', 'IMPACT', 'WORK'].includes(t));
    if (types.length === 1) where.type = types[0];
    else if (types.length > 1) where.type = { in: types };
  }

  if (query.categoryId) where.categoryId = query.categoryId;
  if (query.featured === 'true') where.isFeatured = true;
  if (query.search) {
    where.OR = [
      { title: { contains: query.search, mode: 'insensitive' } },
      { subtitle: { contains: query.search, mode: 'insensitive' } },
      { content: { contains: query.search, mode: 'insensitive' } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.post.findMany({ where, include: postInclude, orderBy, skip, take: limit }),
    prisma.post.count({ where }),
  ]);

  return { items, pagination: buildPaginationMeta({ page, limit, total }) };
};

const getPostByIdOrSlug = async (idOrSlug, isAdmin = false) => {
  const isNumericLegacy = /^\d+$/.test(idOrSlug);
  const where = {
    OR: [
      { id: idOrSlug },
      { slug: idOrSlug },
      ...(isNumericLegacy ? [{ legacyId: parseInt(idOrSlug, 10) }] : []),
    ],
  };

  const post = await prisma.post.findFirst({ where, include: postInclude });
  if (!post) throw ApiError.notFound('Post not found');
  if (!isAdmin && post.status !== 'PUBLISHED') {
    throw ApiError.notFound('Post not found');
  }

  if (!isAdmin) {
    await prisma.post.update({
      where: { id: post.id },
      data: { viewCount: { increment: 1 } },
    }).catch(() => {});
  }

  return post;
};

const createPost = async (data, authorId) => {
  const baseSlug = slugify(data.title);
  const existing = await prisma.post.findUnique({ where: { slug: baseSlug } });
  const slug = existing ? makeUniqueSlug(data.title) : baseSlug;

  return prisma.post.create({
    data: {
      title: sanitizePlainText(data.title),
      slug,
      subtitle: data.subtitle ? sanitizePlainText(data.subtitle) : null,
      content: sanitizeRichHtml(data.content),
      imageUrl: data.imageUrl || null,
      coverMediaId: data.coverMediaId || null,
      icon: data.icon ? sanitizePlainText(data.icon) : null,
      type: data.type || 'NEWS',
      status: data.status || 'PUBLISHED',
      isFeatured: Boolean(data.isFeatured),
      location: data.location ? sanitizePlainText(data.location) : null,
      eventDate: data.eventDate ? sanitizePlainText(data.eventDate) : null,
      categoryId: data.categoryId || null,
      authorId: authorId || null,
      publishedAt: (data.status || 'PUBLISHED') === 'PUBLISHED' ? new Date() : null,
    },
    include: postInclude,
  });
};

const updatePost = async (id, data) => {
  const existing = await prisma.post.findUnique({ where: { id } });
  if (!existing) throw ApiError.notFound('Post not found');

  const updateData = {};
  if (data.title !== undefined) updateData.title = sanitizePlainText(data.title);
  if (data.subtitle !== undefined) updateData.subtitle = data.subtitle ? sanitizePlainText(data.subtitle) : null;
  if (data.content !== undefined) updateData.content = sanitizeRichHtml(data.content);
  if (data.imageUrl !== undefined) updateData.imageUrl = data.imageUrl || null;
  if (data.coverMediaId !== undefined) updateData.coverMediaId = data.coverMediaId || null;
  if (data.icon !== undefined) updateData.icon = data.icon ? sanitizePlainText(data.icon) : null;
  if (data.type !== undefined) updateData.type = data.type;
  if (data.isFeatured !== undefined) updateData.isFeatured = Boolean(data.isFeatured);
  if (data.location !== undefined) updateData.location = data.location ? sanitizePlainText(data.location) : null;
  if (data.eventDate !== undefined) updateData.eventDate = data.eventDate ? sanitizePlainText(data.eventDate) : null;
  if (data.categoryId !== undefined) updateData.categoryId = data.categoryId || null;
  if (data.status !== undefined) {
    updateData.status = data.status;
    if (data.status === 'PUBLISHED' && !existing.publishedAt) {
      updateData.publishedAt = new Date();
    }
  }

  return prisma.post.update({ where: { id }, data: updateData, include: postInclude });
};

const deletePost = async (id) => {
  const existing = await prisma.post.findUnique({ where: { id } });
  if (!existing) throw ApiError.notFound('Post not found');
  await prisma.post.delete({ where: { id } });
};

module.exports = {
  listPosts,
  getPostByIdOrSlug,
  createPost,
  updatePost,
  deletePost,
};
