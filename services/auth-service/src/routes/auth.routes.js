const express  = require('express');
const { body } = require('express-validator');
const { register, login, refresh, logout, getMe, changePassword, updateProfile, googleLogin } = require('../controllers/auth.controller');
const { authenticate } = require('../../../../shared/src/middleware/auth');
const { authLimiter }  = require('../../../../shared/src/middleware/rateLimiter');
const { validate }     = require('../../../../shared/src/utils/validators');

const router = express.Router();

const registerRules = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ min: 2, max: 100 }),
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain uppercase, lowercase, and number'),
  body('role').optional().isIn(['admin','hr','sales','manager','employee','accountant'])
    .withMessage('Invalid role'),
];

const loginRules = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password is required'),
];

const changePasswordRules = [
  body('currentPassword').notEmpty().withMessage('Current password required'),
  body('newPassword')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain uppercase, lowercase, and number'),
];

router.post('/register', authLimiter, registerRules, validate, register);
router.post('/login',    authLimiter, loginRules,    validate, login);
router.post('/google',   authLimiter, googleLogin);
router.post('/refresh',  authLimiter, refresh);
router.post('/logout',   logout);

router.get('/me',               authenticate, getMe);
router.put('/profile',          authenticate, updateProfile);
router.put('/change-password',  authenticate, changePasswordRules, validate, changePassword);

module.exports = router;
