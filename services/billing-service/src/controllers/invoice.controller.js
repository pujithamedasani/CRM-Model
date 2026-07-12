const Invoice   = require('../models/Invoice.model');
const Payment   = require('../models/Payment.model');
const { calculateGST } = require('../../../../shared/src/constants/gst');
const { generateInvoicePDF } = require('../utils/pdfGenerator');
const { parsePagination, buildPaginationMeta } = require('../../../../shared/src/utils/pagination');
const { sendSuccess, sendCreated, sendPaginated, sendError } = require('../../../../shared/src/utils/response');
const { HTTP_STATUS } = require('../../../../shared/src/constants/statusCodes');

function recalcInvoice(body) {
  const items = (body.items || []).map((item) => {
    const lineDiscount = item.discountPct || 0;
    const amount = parseFloat((item.quantity * item.unitPrice * (1 - lineDiscount / 100)).toFixed(2));
    return { ...item, amount };
  });

  const subtotal = items.reduce((s, i) => s + i.amount, 0);
  const gst      = calculateGST(subtotal, body.gstRate || 18, body.isInterState || false, body.discountPct || 0);

  return { ...body, items, ...gst };
}

async function listInvoices(req, res, next) {
  try {
    const { page, limit, skip, sort } = parsePagination(req.query);
    const { status, customerId } = req.query;
    const filter = {};
    if (status)     filter.status     = status;
    if (customerId) filter.customerId = customerId;

    const [invoices, total] = await Promise.all([
      Invoice.find(filter).sort(sort).skip(skip).limit(limit),
      Invoice.countDocuments(filter),
    ]);
    sendPaginated(res, invoices, buildPaginationMeta(total, page, limit));
  } catch (err) { next(err); }
}

async function getInvoice(req, res, next) {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return sendError(res, 'Invoice not found', HTTP_STATUS.NOT_FOUND);
    sendSuccess(res, invoice);
  } catch (err) { next(err); }
}

async function createInvoice(req, res, next) {
  try {
    const data     = recalcInvoice(req.body);
    data.createdBy = req.headers['x-user-id'];
    data.dueAmount = data.totalAmount;
    const invoice  = await Invoice.create(data);
    sendCreated(res, invoice, 'Invoice created');
  } catch (err) { next(err); }
}

async function updateInvoice(req, res, next) {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return sendError(res, 'Invoice not found', HTTP_STATUS.NOT_FOUND);
    if (invoice.status === 'paid') return sendError(res, 'Cannot edit a paid invoice', HTTP_STATUS.BAD_REQUEST);

    const data = recalcInvoice(req.body);
    data.dueAmount = data.totalAmount - (invoice.paidAmount || 0);
    const updated  = await Invoice.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
    sendSuccess(res, updated, 'Invoice updated');
  } catch (err) { next(err); }
}

async function deleteInvoice(req, res, next) {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return sendError(res, 'Invoice not found', HTTP_STATUS.NOT_FOUND);
    if (invoice.status === 'paid') return sendError(res, 'Cannot delete a paid invoice', HTTP_STATUS.BAD_REQUEST);
    await invoice.deleteOne();
    sendSuccess(res, null, 'Invoice deleted');
  } catch (err) { next(err); }
}

async function downloadPDF(req, res, next) {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return sendError(res, 'Invoice not found', HTTP_STATUS.NOT_FOUND);

    const pdfBuffer = await generateInvoicePDF(invoice.toObject());
    res.set({
      'Content-Type':        'application/pdf',
      'Content-Disposition': `attachment; filename="${invoice.invoiceNumber}.pdf"`,
      'Content-Length':      pdfBuffer.length,
    });
    res.send(pdfBuffer);
  } catch (err) { next(err); }
}

async function markSent(req, res, next) {
  try {
    const invoice = await Invoice.findByIdAndUpdate(req.params.id, { status: 'sent' }, { new: true });
    if (!invoice) return sendError(res, 'Invoice not found', HTTP_STATUS.NOT_FOUND);
    sendSuccess(res, invoice, 'Invoice marked as sent');
  } catch (err) { next(err); }
}

async function getStats(req, res, next) {
  try {
    const stats = await Invoice.aggregate([
      { $group: {
        _id: '$status',
        count:       { $sum: 1 },
        totalAmount: { $sum: '$totalAmount' },
        paidAmount:  { $sum: '$paidAmount' },
      }},
    ]);
    const overdue = await Invoice.countDocuments({ status: { $ne: 'paid' }, dueDate: { $lt: new Date() } });
    sendSuccess(res, { byStatus: stats, overdue });
  } catch (err) { next(err); }
}

module.exports = { listInvoices, getInvoice, createInvoice, updateInvoice, deleteInvoice, downloadPDF, markSent, getStats };
