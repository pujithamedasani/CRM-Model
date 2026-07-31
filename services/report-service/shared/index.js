/**
 * Shared Library — Main Entry Point
 * Re-exports all middleware, utils, and constants for use across microservices.
 */

// Middleware
module.exports.authMiddleware     = require('./src/middleware/auth');
module.exports.errorHandler       = require('./src/middleware/errorHandler');
module.exports.rateLimiter        = require('./src/middleware/rateLimiter');
module.exports.logger             = require('./src/middleware/logger');

// Utils
module.exports.responseHelper     = require('./src/utils/response');
module.exports.paginationHelper   = require('./src/utils/pagination');
module.exports.validators         = require('./src/utils/validators');

// Constants
module.exports.ROLES              = require('./src/constants/roles');
module.exports.PERMISSIONS        = require('./src/constants/permissions');
module.exports.GST                = require('./src/constants/gst');
module.exports.HTTP_STATUS        = require('./src/constants/statusCodes');
