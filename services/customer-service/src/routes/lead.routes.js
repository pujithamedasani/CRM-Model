const express = require('express');
const { body } = require('express-validator');
const { listLeads, getLead, createLead, updateLead, deleteLead, convertLead, getPipeline } = require('../controllers/lead.controller');
const { authenticate } = require('../../../../shared/src/middleware/auth');
const { validate }     = require('../../../../shared/src/utils/validators');

const router = express.Router();
router.use(authenticate);

router.get('/',            listLeads);
router.get('/pipeline',    getPipeline);
router.get('/:id',         getLead);
router.post('/', [body('name').notEmpty()], validate, createLead);
router.put('/:id',         updateLead);
router.delete('/:id',      deleteLead);
router.post('/:id/convert', convertLead);

module.exports = router;
