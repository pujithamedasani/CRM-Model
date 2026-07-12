const { Leave } = require('../models/HR.model');
const { parsePagination, buildPaginationMeta } = require('../../../../shared/src/utils/pagination');
const { sendSuccess, sendCreated, sendPaginated, sendError } = require('../../../../shared/src/utils/response');
const { HTTP_STATUS } = require('../../../../shared/src/constants/statusCodes');

async function applyLeave(req, res, next) {
  try {
    const leave = await Leave.create({ ...req.body });
    sendCreated(res, leave, 'Leave application submitted');
  } catch (err) { next(err); }
}

async function listLeaves(req, res, next) {
  try {
    const { page, limit, skip, sort } = parsePagination(req.query);
    const filter = {};
    if (req.query.employeeId) filter.employeeId = req.query.employeeId;
    if (req.query.status)     filter.status     = req.query.status;
    if (req.query.leaveType)  filter.leaveType  = req.query.leaveType;
    const [leaves, total] = await Promise.all([
      Leave.find(filter).populate('employeeId', 'firstName lastName employeeId').sort(sort).skip(skip).limit(limit),
      Leave.countDocuments(filter),
    ]);
    sendPaginated(res, leaves, buildPaginationMeta(total, page, limit));
  } catch (err) { next(err); }
}

async function approveLeave(req, res, next) {
  try {
    const leave = await Leave.findById(req.params.id);
    if (!leave) return sendError(res, 'Leave not found', HTTP_STATUS.NOT_FOUND);
    if (leave.status !== 'pending') return sendError(res, 'Leave is not pending', HTTP_STATUS.BAD_REQUEST);
    leave.status     = 'approved';
    leave.approvedBy = req.headers['x-user-id'];
    leave.approvedAt = new Date();
    await leave.save();
    sendSuccess(res, leave, 'Leave approved');
  } catch (err) { next(err); }
}

async function rejectLeave(req, res, next) {
  try {
    const leave = await Leave.findById(req.params.id);
    if (!leave) return sendError(res, 'Leave not found', HTTP_STATUS.NOT_FOUND);
    if (leave.status !== 'pending') return sendError(res, 'Leave is not pending', HTTP_STATUS.BAD_REQUEST);
    leave.status          = 'rejected';
    leave.rejectedReason  = req.body.reason;
    leave.approvedBy      = req.headers['x-user-id'];
    leave.approvedAt      = new Date();
    await leave.save();
    sendSuccess(res, leave, 'Leave rejected');
  } catch (err) { next(err); }
}

module.exports = { applyLeave, listLeaves, approveLeave, rejectLeave };
