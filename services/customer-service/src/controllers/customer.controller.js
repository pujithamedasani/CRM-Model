const Customer = require('../models/Customer.model');
const { parsePagination, buildPaginationMeta } = require('../../../../shared/src/utils/pagination');
const { sendSuccess, sendCreated, sendPaginated, sendError } = require('../../../../shared/src/utils/response');
const { HTTP_STATUS } = require('../../../../shared/src/constants/statusCodes');

async function listCustomers(req, res, next) {
  try {
    const { page, limit, skip, sort } = parsePagination(req.query);
    const { search, status, type, assignedTo } = req.query;

    const filter = {};
    if (status)     filter.status     = status;
    if (type)       filter.type       = type;
    if (assignedTo) filter.assignedTo = assignedTo;
    if (search)     filter.$text      = { $search: search };

    const [customers, total] = await Promise.all([
      Customer.find(filter).sort(sort).skip(skip).limit(limit),
      Customer.countDocuments(filter),
    ]);

    sendPaginated(res, customers, buildPaginationMeta(total, page, limit));
  } catch (err) { next(err); }
}

async function getCustomer(req, res, next) {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) return sendError(res, 'Customer not found', HTTP_STATUS.NOT_FOUND);
    sendSuccess(res, customer);
  } catch (err) { next(err); }
}

async function createCustomer(req, res, next) {
  try {
    const customer = await Customer.create({ ...req.body, assignedTo: req.body.assignedTo || req.headers['x-user-id'] });
    sendCreated(res, customer, 'Customer created');
  } catch (err) { next(err); }
}

async function updateCustomer(req, res, next) {
  try {
    const customer = await Customer.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!customer) return sendError(res, 'Customer not found', HTTP_STATUS.NOT_FOUND);
    sendSuccess(res, customer, 'Customer updated');
  } catch (err) { next(err); }
}

async function deleteCustomer(req, res, next) {
  try {
    const customer = await Customer.findByIdAndDelete(req.params.id);
    if (!customer) return sendError(res, 'Customer not found', HTTP_STATUS.NOT_FOUND);
    sendSuccess(res, null, 'Customer deleted');
  } catch (err) { next(err); }
}

async function getStats(req, res, next) {
  try {
    const stats = await Customer.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    const total = await Customer.countDocuments();
    sendSuccess(res, { total, byStatus: stats });
  } catch (err) { next(err); }
}

module.exports = { listCustomers, getCustomer, createCustomer, updateCustomer, deleteCustomer, getStats };
