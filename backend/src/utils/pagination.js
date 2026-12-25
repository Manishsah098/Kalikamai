const parsePagination = (query = {}, defaults = { page: 1, limit: 12, maxLimit: 100 }) => {
  const page = Math.max(1, parseInt(query.page, 10) || defaults.page);
  const rawLimit = parseInt(query.limit, 10) || defaults.limit;
  const limit = Math.min(defaults.maxLimit, Math.max(1, rawLimit));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

const buildPaginationMeta = ({ page, limit, total }) => {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  return {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
};

const parseSort = (query = {}, allowedFields = ['createdAt'], defaultField = 'createdAt', defaultOrder = 'desc') => {
  const sortBy = allowedFields.includes(query.sortBy) ? query.sortBy : defaultField;
  const sortOrder = query.sortOrder === 'asc' || query.sortOrder === 'desc' ? query.sortOrder : defaultOrder;
  return { [sortBy]: sortOrder };
};

module.exports = { parsePagination, buildPaginationMeta, parseSort };
