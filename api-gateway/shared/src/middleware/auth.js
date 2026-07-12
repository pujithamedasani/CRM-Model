const jwt = require('jsonwebtoken');
const { HTTP_STATUS } = require('../constants/statusCodes');

/**
 * JWT Authentication Middleware
 * Verifies the Bearer token and attaches the decoded payload to req.user
 */
function authenticate(req, res, next) {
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
    req.user = decoded; // { userId, email, role, permissions[] }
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

/**
 * Role-based authorization middleware.
 * @param {...string} roles - allowed roles
 * @example router.get('/admin', authenticate, authorize('admin', 'manager'), handler)
 */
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

/**
 * Permission-based authorization middleware.
 * @param {string} permission - required permission string
 * @example router.post('/invoice', authenticate, requirePermission('create:invoice'), handler)
 */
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
