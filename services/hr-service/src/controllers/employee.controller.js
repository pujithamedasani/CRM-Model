const Employee = require('../models/Employee.model');
const { parsePagination, buildPaginationMeta } = require('../../../../shared/src/utils/pagination');
const { sendSuccess, sendCreated, sendPaginated, sendError } = require('../../../../shared/src/utils/response');
const { HTTP_STATUS } = require('../../../../shared/src/constants/statusCodes');

async function listEmployees(req, res, next) {
  try {
    const { page, limit, skip, sort } = parsePagination(req.query);
    const { search, status, department, employeeType } = req.query;
    const filter = {};
    if (status)       filter.status       = status;
    if (department)   filter.department   = department;
    if (employeeType) filter.employeeType = employeeType;
    if (search)       filter.$text        = { $search: search };
    const [employees, total] = await Promise.all([
      Employee.find(filter).populate('department', 'name').sort(sort).skip(skip).limit(limit),
      Employee.countDocuments(filter),
    ]);
    sendPaginated(res, employees, buildPaginationMeta(total, page, limit));
  } catch (err) { next(err); }
}

async function getEmployee(req, res, next) {
  try {
    const e = await Employee.findById(req.params.id).populate('department', 'name').populate('reportingTo', 'firstName lastName employeeId');
    if (!e) return sendError(res, 'Employee not found', HTTP_STATUS.NOT_FOUND);
    sendSuccess(res, e);
  } catch (err) { next(err); }
}

async function createEmployee(req, res, next) {
  try {
    const e = await Employee.create(req.body);
    sendCreated(res, e, 'Employee created');
  } catch (err) { next(err); }
}

async function updateEmployee(req, res, next) {
  try {
    const e = await Employee.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!e) return sendError(res, 'Employee not found', HTTP_STATUS.NOT_FOUND);
    sendSuccess(res, e, 'Employee updated');
  } catch (err) { next(err); }
}

async function getStats(req, res, next) {
  try {
    const [total, active] = await Promise.all([
      Employee.countDocuments(),
      Employee.countDocuments({ status: 'active' }),
    ]);
    sendSuccess(res, { total, active, inactive: total - active });
  } catch (err) { next(err); }
}

module.exports = { listEmployees, getEmployee, createEmployee, updateEmployee, getStats };
