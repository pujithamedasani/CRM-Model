const { validationResult } = require('express-validator');
const { HTTP_STATUS } = require('../constants/statusCodes');

/**
 * Express middleware — runs after express-validator chains.
 * Returns 422 if validation errors exist.
 */
function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(HTTP_STATUS.UNPROCESSABLE_ENTITY).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
}

/**
 * Sanitize a string to prevent XSS
 * @param {string} str
 */
function sanitizeString(str) {
  if (typeof str !== 'string') return str;
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

/**
 * Validate Indian mobile number
 * @param {string} phone
 */
function isValidIndianPhone(phone) {
  return /^[6-9]\d{9}$/.test(phone);
}

/**
 * Validate GSTIN (India)
 * Format: 2 digits + 5 alpha + 4 digits + 1 alpha + 1 char + Z + 1 alphanum
 * @param {string} gstin
 */
function isValidGSTIN(gstin) {
  return /^\d{2}[A-Z]{5}\d{4}[A-Z]{1}[A-Z\d]{1}Z[A-Z\d]{1}$/.test(gstin);
}

/**
 * Validate PAN (India)
 * @param {string} pan
 */
function isValidPAN(pan) {
  return /^[A-Z]{5}\d{4}[A-Z]{1}$/.test(pan);
}

module.exports = { validate, sanitizeString, isValidIndianPhone, isValidGSTIN, isValidPAN };
