const express = require('express');
const { Quotation } = require('../models/Sales.model');
const { parsePagination, buildPaginationMeta } = require('../../../../shared/src/utils/pagination');
const { sendSuccess, sendCreated, sendPaginated, sendError } = require('../../../../shared/src/utils/response');
const { authenticate } = require('../../../../shared/src/middleware/auth');
const { HTTP_STATUS } = require('../../../../shared/src/constants/statusCodes');
const router = express.Router();
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const { page, limit, skip, sort } = parsePagination(req.query);
    const filter = {};
    if (req.query.status)     filter.status     = req.query.status;
    if (req.query.customerId) filter.customerId = req.query.customerId;
    const [items, total] = await Promise.all([Quotation.find(filter).sort(sort).skip(skip).limit(limit), Quotation.countDocuments(filter)]);
    sendPaginated(res, items, buildPaginationMeta(total, page, limit));
  } catch(e){ next(e); }
});
router.get('/:id', async (req, res, next) => {
  try {
    const item = await Quotation.findById(req.params.id);
    if (!item) return sendError(res, 'Not found', HTTP_STATUS.NOT_FOUND);
    sendSuccess(res, item);
  } catch(e){ next(e); }
});
router.post('/', async (req, res, next) => {
  try { sendCreated(res, await Quotation.create(req.body), 'Quotation created'); } catch(e){ next(e); }
});
router.put('/:id', async (req, res, next) => {
  try {
    const item = await Quotation.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!item) return sendError(res, 'Not found', HTTP_STATUS.NOT_FOUND);
    sendSuccess(res, item, 'Quotation updated');
  } catch(e){ next(e); }
});

module.exports = router;
