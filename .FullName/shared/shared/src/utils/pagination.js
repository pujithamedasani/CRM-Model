/**
 * Pagination utility — parses query params and builds Mongoose query options.
 */

/**
 * Parse pagination parameters from Express request query
 * @param {object} query - req.query
 * @param {number} defaultLimit
 * @returns {{ page, limit, skip, sort }}
 */
function parsePagination(query, defaultLimit = 10) {
  const page  = Math.max(1, parseInt(query.page,  10) || 1);
  const limit = Math.min(100, parseInt(query.limit, 10) || defaultLimit);
  const skip  = (page - 1) * limit;

  // Sort: e.g. ?sort=-createdAt  (minus = descending)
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
    sort = { createdAt: -1 }; // default: newest first
  }

  return { page, limit, skip, sort };
}

/**
 * Build pagination metadata for response
 * @param {number} total - total document count
 * @param {number} page
 * @param {number} limit
 */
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
