

function sendSuccess(res, data = null, message = 'Success', statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    timestamp: new Date().toISOString(),
  });
}

function sendCreated(res, data, message = 'Created successfully') {
  return sendSuccess(res, data, message, 201);
}

function sendPaginated(res, items, pagination, message = 'Success') {
  return res.status(200).json({
    success: true,
    message,
    data: items,
    pagination,
    timestamp: new Date().toISOString(),
  });
}

function sendError(res, message = 'Error', statusCode = 500, errors = null) {
  return res.status(statusCode).json({
    success: false,
    message,
    ...(errors && { errors }),
    timestamp: new Date().toISOString(),
  });
}

module.exports = { sendSuccess, sendCreated, sendPaginated, sendError };
