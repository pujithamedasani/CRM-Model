const jwt = require('jsonwebtoken');
const { HTTP_STATUS } = require('../constants/statusCodes');

function authenticate(req, res, next) {
  // Trust headers set by the API Gateway
  const gatewayUserId = req.headers['x-user-id'];
  if (gatewayUserId) {
    req.user = {
      userId: gatewayUserId,
      role: req.headers['x-user-role'] || '',
      email: req.headers['x-user-email'] || '',
      permissions: req.headers['x-user-permissions'] ? JSON.parse(req.headers['x-user-permissions']) : [],
    };
    return next();
  }

  // Fallback: Verify JWT if hitting the microservice directly
  const authHeader = req.headers['authorization'];

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(HTTP_STATUS.UNAUTHORIZED).json({
      success: false,
      message: 'Access denied. No token provided.',
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: 'Token expired. Please refresh your token.',
      });
    }
    return res.status(HTTP_STATUS.UNAUTHORIZED).json({
      success: false,
      message: 'Invalid token.',
    });
  }
}

function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: 'Not authenticated.',
      });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        message: `Access denied. Required role: ${roles.join(' or ')}.`,
      });
    }
    next();
  };
}

function requirePermission(permission) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: 'Not authenticated.',
      });
    }
    if (!req.user.permissions || !req.user.permissions.includes(permission)) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        message: `Access denied. Missing permission: ${permission}.`,
      });
    }
    next();
  };
}

module.exports = { authenticate, authorize, requirePermission };
