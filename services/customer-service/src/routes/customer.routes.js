const express = require('express');
const { body } = require('express-validator');
const { listCustomers, getCustomer, createCustomer, updateCustomer, deleteCustomer, getStats } = require('../controllers/customer.controller');
const { authenticate } = require('../../../../shared/src/middleware/auth');
const { validate }     = require('../../../../shared/src/utils/validators');

const router = express.Router();
router.use(authenticate);

router.get('/',       listCustomers);
router.get('/stats',  getStats);
router.get('/:id',    getCustomer);
router.post('/', [
  body('name').notEmpty().withMessage('Name required'),
  body('email').isEmail().withMessage('Valid email required'),
], validate, createCustomer);
router.put('/:id',    updateCustomer);
router.delete('/:id', deleteCustomer);

module.exports = router;
