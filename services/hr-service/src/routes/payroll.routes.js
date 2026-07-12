const express = require('express');
const { generatePayroll, listPayroll, markPaid, downloadPDF } = require('../controllers/payroll.controller');
const { authenticate, authorize } = require('../../../../shared/src/middleware/auth');
const router = express.Router();
router.use(authenticate);

router.get('/', listPayroll);
router.get('/:id/pdf', downloadPDF);
router.post('/', authorize('admin', 'hr'), generatePayroll);
router.put('/:id/pay', authorize('admin', 'hr'), markPaid);

module.exports = router;
