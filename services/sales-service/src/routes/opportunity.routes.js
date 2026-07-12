const express = require('express');
const { Opportunity } = require('../models/Sales.model');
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
    if (req.query.stage)      filter.stage      = req.query.stage;
    if (req.query.assignedTo) filter.assignedTo = req.query.assignedTo;
    const [items, total] = await Promise.all([Opportunity.find(filter).sort(sort).skip(skip).limit(limit), Opportunity.countDocuments(filter)]);
    sendPaginated(res, items, buildPaginationMeta(total, page, limit));
  } catch(e){ next(e); }
});

router.get('/board', async (_req, res, next) => {
  try {
    const board = await Opportunity.aggregate([
      { $group: { _id: '$stage', count: { $sum: 1 }, totalValue: { $sum: '$value' }, opportunities: { $push: { _id: '$_id', title: '$title', value: '$value', probability: '$probability', customerName: '$customerName' } } } },
    ]);
    sendSuccess(res, board);
  } catch(e){ next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const item = await Opportunity.findById(req.params.id);
    if (!item) return sendError(res, 'Opportunity not found', HTTP_STATUS.NOT_FOUND);
    sendSuccess(res, item);
  } catch(e){ next(e); }
});
router.post('/', async (req, res, next) => {
  try { sendCreated(res, await Opportunity.create({ ...req.body, assignedTo: req.body.assignedTo || req.headers['x-user-id'] }), 'Opportunity created'); } catch(e){ next(e); }
});
router.put('/:id', async (req, res, next) => {
  try {
    const item = await Opportunity.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!item) return sendError(res, 'Not found', HTTP_STATUS.NOT_FOUND);
    sendSuccess(res, item, 'Opportunity updated');
  } catch(e){ next(e); }
});
router.delete('/:id', async (req, res, next) => {
  try { await Opportunity.findByIdAndDelete(req.params.id); sendSuccess(res, null, 'Deleted'); } catch(e){ next(e); }
});

module.exports = router;
