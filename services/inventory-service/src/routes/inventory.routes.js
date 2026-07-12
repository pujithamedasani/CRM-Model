const express = require('express');
const { Product, Stock, Supplier, PurchaseOrder } = require('../models/Inventory.model');
const { parsePagination, buildPaginationMeta } = require('../../../../shared/src/utils/pagination');
const { sendSuccess, sendCreated, sendPaginated, sendError } = require('../../../../shared/src/utils/response');
const { authenticate } = require('../../../../shared/src/middleware/auth');
const { HTTP_STATUS } = require('../../../../shared/src/constants/statusCodes');

function makeRouter(Model, tag) {
  const router = express.Router();
  router.use(authenticate);
  router.get('/', async (req, res, next) => {
    try {
      const { page, limit, skip, sort } = parsePagination(req.query);
      const filter = req.query.search ? { $text: { $search: req.query.search } } : {};
      const [items, total] = await Promise.all([Model.find(filter).sort(sort).skip(skip).limit(limit), Model.countDocuments(filter)]);
      sendPaginated(res, items, buildPaginationMeta(total, page, limit));
    } catch(e){ next(e); }
  });
  router.get('/:id', async (req, res, next) => {
    try {
      const item = await Model.findById(req.params.id);
      if (!item) return sendError(res, `${tag} not found`, HTTP_STATUS.NOT_FOUND);
      sendSuccess(res, item);
    } catch(e){ next(e); }
  });
  router.post('/', async (req, res, next) => {
    try { sendCreated(res, await Model.create(req.body), `${tag} created`); } catch(e){ next(e); }
  });
  router.put('/:id', async (req, res, next) => {
    try {
      const item = await Model.findByIdAndUpdate(req.params.id, req.body, { new: true });
      if (!item) return sendError(res, `${tag} not found`, HTTP_STATUS.NOT_FOUND);
      sendSuccess(res, item, `${tag} updated`);
    } catch(e){ next(e); }
  });
  router.delete('/:id', async (req, res, next) => {
    try { await Model.findByIdAndDelete(req.params.id); sendSuccess(res, null, `${tag} deleted`); } catch(e){ next(e); }
  });
  return router;
}

module.exports = {
  productRouter:       makeRouter(Product, 'Product'),
  stockRouter:         makeRouter(Stock, 'Stock'),
  supplierRouter:      makeRouter(Supplier, 'Supplier'),
  purchaseOrderRouter: makeRouter(PurchaseOrder, 'Purchase Order'),
};
