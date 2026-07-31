

function parsePagination(query, defaultLimit = 10) {
  const page  = Math.max(1, parseInt(query.page,  10) || 1);
  const limit = Math.min(100, parseInt(query.limit, 10) || defaultLimit);
  const skip  = (page - 1) * limit;


  let sort = {};
  if (query.sort) {
    query.sort.split(',').forEach((field) => {
      if (field.startsWith('-')) {
        sort[field.slice(1)] = -1;
      } else {
        sort[field] = 1;
      }
    });
  } else {
    sort = { createdAt: -1 };
  }

  return { page, limit, skip, sort };
}

function buildPaginationMeta(total, page, limit) {
  return {
    total,
    page,
    limit,
    pages:    Math.ceil(total / limit),
    hasNext:  page < Math.ceil(total / limit),
    hasPrev:  page > 1,
  };
}

module.exports = { parsePagination, buildPaginationMeta };
