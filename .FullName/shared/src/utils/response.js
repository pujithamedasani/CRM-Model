/**
 * Standard API response helpers.
 * Keeps response shape consistent across all microservices.
 */

/**
 * Send a success response
 * @param {import('express').Response} res
 * @param {*} data
 * @param {string} message
 * @param {number} statusCode
 */
function sendSuccess(res, data = null, message = 'Success', statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    timestamp: new Date().toISOString(),
  });
}

/**
 * Send a created response (201)
 */
function sendCreated(res, data, message = 'Created successfully') {
  return sendSuccess(res, data, message, 201);
}

/**
 * Send a paginated response
 * @param {import('express').Response} res
 * @param {Array} items
 * @param {object} pagination - { page, limit, total, pages }
 * @param {string} message
 */
function sendPaginated(res, items, pagination, message = 'Success') {
  return res.status(200).json({
    success: true,
    message,
    data: items,
    pagination,
    timestamp: new Date().toISOString(),
  });
}

/**
 * Send an error response
 * @param {import('express').Response} res
 * @param {string} message
 * @param {number} statusCode
 * @param {*} errors
 */
function sendError(res, message = 'Error', statusCode = 500, errors = null) {
  return res.status(statusCode).json({
    success: false,
    message,
    ...(errors && { errors }),
    timestamp: new Date().toISOString(),
  });
}

module.exports = { sendSuccess, sendCreated, sendPaginated, sendError };
