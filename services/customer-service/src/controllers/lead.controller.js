const Lead     = require('../models/Lead.model');
const Customer = require('../models/Customer.model');
const { parsePagination, buildPaginationMeta } = require('../../../../shared/src/utils/pagination');
const { sendSuccess, sendCreated, sendPaginated, sendError } = require('../../../../shared/src/utils/response');
const { HTTP_STATUS } = require('../../../../shared/src/constants/statusCodes');

async function listLeads(req, res, next) {
  try {
    const { page, limit, skip, sort } = parsePagination(req.query);
    const { search, status, source, priority, assignedTo } = req.query;
    const filter = {};
    if (status)     filter.status     = status;
    if (source)     filter.source     = source;
    if (priority)   filter.priority   = priority;
    if (assignedTo) filter.assignedTo = assignedTo;
    if (search)     filter.$text      = { $search: search };

    const [leads, total] = await Promise.all([
      Lead.find(filter).sort(sort).skip(skip).limit(limit),
      Lead.countDocuments(filter),
    ]);
    sendPaginated(res, leads, buildPaginationMeta(total, page, limit));
  } catch (err) { next(err); }
}

async function getLead(req, res, next) {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return sendError(res, 'Lead not found', HTTP_STATUS.NOT_FOUND);
    sendSuccess(res, lead);
  } catch (err) { next(err); }
}

async function createLead(req, res, next) {
  try {
    const lead = await Lead.create({ ...req.body, assignedTo: req.body.assignedTo || req.headers['x-user-id'] });
    sendCreated(res, lead, 'Lead created');
  } catch (err) { next(err); }
}

async function updateLead(req, res, next) {
  try {
    const lead = await Lead.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!lead) return sendError(res, 'Lead not found', HTTP_STATUS.NOT_FOUND);
    sendSuccess(res, lead, 'Lead updated');
  } catch (err) { next(err); }
}

async function deleteLead(req, res, next) {
  try {
    const lead = await Lead.findByIdAndDelete(req.params.id);
    if (!lead) return sendError(res, 'Lead not found', HTTP_STATUS.NOT_FOUND);
    sendSuccess(res, null, 'Lead deleted');
  } catch (err) { next(err); }
}

async function convertLead(req, res, next) {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return sendError(res, 'Lead not found', HTTP_STATUS.NOT_FOUND);
    if (lead.status === 'converted') return sendError(res, 'Lead already converted', HTTP_STATUS.CONFLICT);

    const customer = await Customer.create({
      name:       lead.name,
      email:      lead.email,
      phone:      lead.phone,
      company:    lead.company,
      source:     lead.source,
      assignedTo: lead.assignedTo,
      status:     'active',
    });

    lead.status      = 'converted';
    lead.convertedAt = new Date();
    lead.convertedTo = customer._id;
    await lead.save();

    sendSuccess(res, { lead, customer }, 'Lead converted to customer');
  } catch (err) { next(err); }
}

async function getPipeline(req, res, next) {
  try {
    const pipeline = await Lead.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 }, totalValue: { $sum: '$estimatedValue' } } },
      { $sort: { _id: 1 } },
    ]);
    sendSuccess(res, pipeline);
  } catch (err) { next(err); }
}

module.exports = { listLeads, getLead, createLead, updateLead, deleteLead, convertLead, getPipeline };
