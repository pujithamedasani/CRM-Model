const express = require('express');
const { Order } = require('../models/Sales.model');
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
    const [items, total] = await Promise.all([Order.find(filter).sort(sort).skip(skip).limit(limit), Order.countDocuments(filter)]);
    sendPaginated(res, items, buildPaginationMeta(total, page, limit));
  } catch(e){ next(e); }
});
router.get('/:id', async (req, res, next) => {
  try {
    const item = await Order.findById(req.params.id);
    if (!item) return sendError(res, 'Not found', HTTP_STATUS.NOT_FOUND);
    sendSuccess(res, item);
  } catch(e){ next(e); }
});
router.post('/', async (req, res, next) => {
  try { sendCreated(res, await Order.create(req.body), 'Order created'); } catch(e){ next(e); }
});
router.put('/:id', async (req, res, next) => {
  try {
    const item = await Order.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!item) return sendError(res, 'Not found', HTTP_STATUS.NOT_FOUND);
    sendSuccess(res, item, 'Order updated');
  } catch(e){ next(e); }
});

module.exports = router;
