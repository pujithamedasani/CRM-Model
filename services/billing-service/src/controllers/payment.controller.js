const Payment = require('../models/Payment.model');
const Invoice = require('../models/Invoice.model');
const { parsePagination, buildPaginationMeta } = require('../../../../shared/src/utils/pagination');
const { sendSuccess, sendCreated, sendPaginated, sendError } = require('../../../../shared/src/utils/response');
const { HTTP_STATUS } = require('../../../../shared/src/constants/statusCodes');

async function recordPayment(req, res, next) {
  try {
    const invoice = await Invoice.findById(req.body.invoiceId);
    if (!invoice) return sendError(res, 'Invoice not found', HTTP_STATUS.NOT_FOUND);
    if (invoice.status === 'paid') return sendError(res, 'Invoice already fully paid', HTTP_STATUS.BAD_REQUEST);

    const amount = Number(req.body.amount);
    if (amount <= 0 || amount > invoice.dueAmount) {
      return sendError(res, `Payment amount must be between 0.01 and ${invoice.dueAmount}`, HTTP_STATUS.BAD_REQUEST);
    }

    const payment = await Payment.create({
      ...req.body,
      invoiceNumber: invoice.invoiceNumber,
      recordedBy:    req.headers['x-user-id'],
    });


    invoice.paidAmount = parseFloat(((invoice.paidAmount || 0) + amount).toFixed(2));
    invoice.dueAmount  = parseFloat((invoice.totalAmount - invoice.paidAmount).toFixed(2));
    invoice.status     = invoice.dueAmount <= 0 ? 'paid' : 'partial';
    await invoice.save();

    sendCreated(res, { payment, invoice: { invoiceNumber: invoice.invoiceNumber, status: invoice.status, dueAmount: invoice.dueAmount } }, 'Payment recorded');
  } catch (err) { next(err); }
}

async function listPayments(req, res, next) {
  try {
    const { page, limit, skip, sort } = parsePagination(req.query);
    const filter = {};
    if (req.query.invoiceId)  filter.invoiceId  = req.query.invoiceId;
    if (req.query.customerId) filter.customerId = req.query.customerId;

    const [payments, total] = await Promise.all([
      Payment.find(filter).sort(sort).skip(skip).limit(limit),
      Payment.countDocuments(filter),
    ]);
    sendPaginated(res, payments, buildPaginationMeta(total, page, limit));
  } catch (err) { next(err); }
}

async function getPayment(req, res, next) {
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment) return sendError(res, 'Payment not found', HTTP_STATUS.NOT_FOUND);
    sendSuccess(res, payment);
  } catch (err) { next(err); }
}

module.exports = { recordPayment, listPayments, getPayment };
