const mongoose = require('mongoose');

const lineItemSchema = new mongoose.Schema({
  description:  { type: String, required: true },
  hsnCode:      { type: String },
  quantity:     { type: Number, required: true, min: 1 },
  unitPrice:    { type: Number, required: true, min: 0 },
  unit:         { type: String, default: 'nos' },
  discountPct:  { type: Number, default: 0, min: 0, max: 100 },
  amount:       { type: Number },
}, { _id: true });

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: { type: String, unique: true },
    customerId:    { type: mongoose.Schema.Types.ObjectId, required: true },
    customerName:  { type: String, required: true },
    customerGSTIN: { type: String },
    customerAddress: { type: String },
    orderId:       { type: mongoose.Schema.Types.ObjectId },
    quotationId:   { type: mongoose.Schema.Types.ObjectId },
    items:         { type: [lineItemSchema], required: true },


    subtotal:      { type: Number, required: true },
    discountPct:   { type: Number, default: 0 },
    discountAmount:{ type: Number, default: 0 },
    taxableAmount: { type: Number },
    gstRate:       { type: Number, default: 18 },
    isInterState:  { type: Boolean, default: false },
    cgst:          { type: Number, default: 0 },
    sgst:          { type: Number, default: 0 },
    igst:          { type: Number, default: 0 },
    totalTax:      { type: Number },
    totalAmount:   { type: Number },
    paidAmount:    { type: Number, default: 0 },
    dueAmount:     { type: Number },

    status: {
      type:    String,
      enum:    ['draft', 'sent', 'paid', 'partial', 'overdue', 'cancelled'],
      default: 'draft',
    },
    dueDate:   { type: Date },
    invoiceDate:{ type: Date, default: Date.now },
    pdfUrl:    { type: String },
    notes:     { type: String },
    termsAndConditions: { type: String },
    createdBy: { type: String },
  },
  { timestamps: true },
);

invoiceSchema.pre('save', async function (next) {
  if (this.invoiceNumber) return next();
  const count  = await this.constructor.countDocuments();
  const year   = new Date().getFullYear();
  const month  = String(new Date().getMonth() + 1).padStart(2, '0');
  this.invoiceNumber = `INV-${year}${month}-${String(count + 1).padStart(4, '0')}`;
  next();
});

invoiceSchema.index({ customerId: 1 });
invoiceSchema.index({ status: 1 });
invoiceSchema.index({ invoiceNumber: 1 });
invoiceSchema.index({ dueDate: 1 });

module.exports = mongoose.model('Invoice', invoiceSchema);
