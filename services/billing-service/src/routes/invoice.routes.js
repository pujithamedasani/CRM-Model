const express = require('express');
const { listInvoices, getInvoice, createInvoice, updateInvoice, deleteInvoice, downloadPDF, markSent, getStats } = require('../controllers/invoice.controller');
const { authenticate } = require('../../../../shared/src/middleware/auth');
const router = express.Router();
router.use(authenticate);

router.get('/',           listInvoices);
router.get('/stats',      getStats);
router.get('/:id',        getInvoice);
router.get('/:id/pdf',    downloadPDF);
router.post('/',          createInvoice);
router.put('/:id',        updateInvoice);
router.put('/:id/send',   markSent);
router.delete('/:id',     deleteInvoice);

module.exports = router;
