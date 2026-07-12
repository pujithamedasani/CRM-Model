const express = require('express');
const { Department } = require('../models/HR.model');
const { sendSuccess, sendCreated } = require('../../../../shared/src/utils/response');
const { authenticate } = require('../../../../shared/src/middleware/auth');
const router = express.Router();
router.use(authenticate);
router.get('/', async (_req, res, next) => {
  try { sendSuccess(res, await Department.find().sort({ name: 1 })); } catch(e){ next(e); }
});
router.post('/', async (req, res, next) => {
  try { sendCreated(res, await Department.create(req.body), 'Department created'); } catch(e){ next(e); }
});
router.put('/:id', async (req, res, next) => {
  try { sendSuccess(res, await Department.findByIdAndUpdate(req.params.id, req.body, { new: true })); } catch(e){ next(e); }
});
module.exports = router;
