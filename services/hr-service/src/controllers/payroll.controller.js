const { Payroll } = require('../models/HR.model');
const Employee = require('../models/Employee.model');
const { parsePagination, buildPaginationMeta } = require('../../../../shared/src/utils/pagination');
const { sendSuccess, sendCreated, sendPaginated, sendError } = require('../../../../shared/src/utils/response');
const { HTTP_STATUS } = require('../../../../shared/src/constants/statusCodes');
const { generateSalarySlipPDF } = require('../utils/pdfGenerator');

function calculatePayroll(employee, overrides = {}) {
  const basic      = overrides.basicSalary   ?? employee.basicSalary   ?? 0;
  const hra        = overrides.hra           ?? employee.hra            ?? 0;
  const allowances = overrides.allowances    ?? employee.allowances     ?? 0;
  const bonus      = overrides.bonus         ?? 0;
  const overtimePay= overrides.overtimePay   ?? 0;

  const grossSalary = basic + hra + allowances + bonus + overtimePay;
  const pfDeduction  = parseFloat((basic * 0.12).toFixed(2));
  const esiDeduction = basic <= 21000 ? parseFloat((grossSalary * 0.0175).toFixed(2)) : 0;
  const tdsDeduction = overrides.tdsDeduction ?? 0;
  const loanDeduction= overrides.loanDeduction ?? 0;
  const leaveDed    = overrides.leaveDed ?? 0;
  const totalDeductions = pfDeduction + esiDeduction + tdsDeduction + loanDeduction + leaveDed;
  const netPay = parseFloat((grossSalary - totalDeductions).toFixed(2));

  return { basic, hra, allowances, bonus, overtimePay, grossSalary, pfDeduction, esiDeduction, tdsDeduction, loanDeduction, leaveDed, totalDeductions, netPay };
}

async function generatePayroll(req, res, next) {
  try {
    const { employeeId, month, year, ...overrides } = req.body;
    const existing = await Payroll.findOne({ employeeId, month, year });
    if (existing) return sendError(res, 'Payroll already generated for this month', HTTP_STATUS.CONFLICT);

    const employee = await Employee.findById(employeeId);
    if (!employee) return sendError(res, 'Employee not found', HTTP_STATUS.NOT_FOUND);

    const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const calc  = calculatePayroll(employee, overrides);
    const payroll = await Payroll.create({
      employeeId, month, year,
      payPeriod:    `${monthNames[month-1]} ${year}`,
      processedBy:  req.headers['x-user-id'],
      status:       'processed',
      ...calc,
    });
    sendCreated(res, payroll, 'Payroll generated');
  } catch (err) { next(err); }
}

async function listPayroll(req, res, next) {
  try {
    const { page, limit, skip, sort } = parsePagination(req.query);
    const filter = {};
    if (req.query.employeeId) filter.employeeId = req.query.employeeId;
    if (req.query.month)      filter.month      = Number(req.query.month);
    if (req.query.year)       filter.year       = Number(req.query.year);
    if (req.query.status)     filter.status     = req.query.status;
    const [records, total] = await Promise.all([
      Payroll.find(filter).populate('employeeId', 'firstName lastName employeeId').sort(sort).skip(skip).limit(limit),
      Payroll.countDocuments(filter),
    ]);
    sendPaginated(res, records, buildPaginationMeta(total, page, limit));
  } catch (err) { next(err); }
}

async function markPaid(req, res, next) {
  try {
    const payroll = await Payroll.findByIdAndUpdate(req.params.id, { status: 'paid', paidOn: new Date() }, { new: true });
    if (!payroll) return sendError(res, 'Payroll record not found', HTTP_STATUS.NOT_FOUND);
    sendSuccess(res, payroll, 'Payroll marked as paid');
  } catch (err) { next(err); }
}

async function downloadPDF(req, res, next) {
  try {
    const payroll = await Payroll.findById(req.params.id)
      .populate('employeeId', 'firstName lastName employeeId department designation');
    if (!payroll) return sendError(res, 'Payroll not found', HTTP_STATUS.NOT_FOUND);

    const pdfBuffer = await generateSalarySlipPDF(payroll);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=SalarySlip_${payroll.month}_${payroll.year}.pdf`);
    res.send(pdfBuffer);
  } catch (err) {
    next(err);
  }
}

module.exports = { generatePayroll, listPayroll, markPaid, calculatePayroll, downloadPDF };
