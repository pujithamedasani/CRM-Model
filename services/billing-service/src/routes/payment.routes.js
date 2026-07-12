const express = require('express');
const { recordPayment, listPayments, getPayment } = require('../controllers/payment.controller');
const { authenticate } = require('../../../../shared/src/middleware/auth');
const router = express.Router();
router.use(authenticate);

router.get('/',    listPayments);
router.get('/:id', getPayment);
router.post('/',   recordPayment);

module.exports = router;
