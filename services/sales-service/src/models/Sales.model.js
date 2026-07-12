const mongoose = require('mongoose');

const opportunitySchema = new mongoose.Schema(
  {
    title:       { type: String, required: true, trim: true },
    customerId:  { type: mongoose.Schema.Types.ObjectId },
    customerName:{ type: String },
    leadId:      { type: mongoose.Schema.Types.ObjectId },
    stage: {
      type:    String,
      enum:    ['prospecting', 'qualification', 'proposal', 'negotiation', 'closed_won', 'closed_lost'],
      default: 'prospecting',
    },
    probability:  { type: Number, min: 0, max: 100, default: 10 },
    value:        { type: Number, default: 0 },
    currency:     { type: String, default: 'INR' },
    expectedCloseDate: { type: Date },
    assignedTo:   { type: String },
    notes:        { type: String },
    lostReason:   { type: String },
    wonAt:        { type: Date },
    lostAt:       { type: Date },
    products:     [{ name: String, quantity: Number, price: Number }],
  },
  { timestamps: true },
);
opportunitySchema.index({ stage: 1 });
opportunitySchema.index({ assignedTo: 1 });

const quoteItemSchema = new mongoose.Schema({
  description: String,
  quantity:    { type: Number, default: 1 },
  unitPrice:   { type: Number, default: 0 },
  discount:    { type: Number, default: 0 },
  amount:      Number,
}, { _id: true });

const quotationSchema = new mongoose.Schema(
  {
    quoteNumber:   { type: String, unique: true },
    opportunityId: { type: mongoose.Schema.Types.ObjectId },
    customerId:    { type: mongoose.Schema.Types.ObjectId, required: true },
    customerName:  { type: String, required: true },
    items:         [quoteItemSchema],
    subtotal:      { type: Number, default: 0 },
    discountPct:   { type: Number, default: 0 },
    totalAmount:   { type: Number, default: 0 },
    validUntil:    { type: Date },
    status:        {
      type:    String,
      enum:    ['draft', 'sent', 'accepted', 'rejected', 'expired'],
      default: 'draft',
    },
    notes:         { type: String },
    assignedTo:    { type: String },
  },
  { timestamps: true },
);

quotationSchema.pre('save', async function (next) {
  if (this.quoteNumber) return next();
  const count = await this.constructor.countDocuments();
  this.quoteNumber = `QT-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;
  next();
});

const orderSchema = new mongoose.Schema(
  {
    orderNumber:   { type: String, unique: true },
    customerId:    { type: mongoose.Schema.Types.ObjectId, required: true },
    customerName:  { type: String, required: true },
    quotationId:   { type: mongoose.Schema.Types.ObjectId },
    items:         [quoteItemSchema],
    totalAmount:   { type: Number, default: 0 },
    status: {
      type:    String,
      enum:    ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'],
      default: 'pending',
    },
    deliveryDate:  { type: Date },
    shippingAddress: { type: String },
    notes:         { type: String },
    assignedTo:    { type: String },
    invoiceId:     { type: mongoose.Schema.Types.ObjectId },
  },
  { timestamps: true },
);

orderSchema.pre('save', async function (next) {
  if (this.orderNumber) return next();
  const count = await this.constructor.countDocuments();
  this.orderNumber = `ORD-${new Date().getFullYear()}-${String(count + 1).padStart(5, '0')}`;
  next();
});

const Opportunity = mongoose.model('Opportunity', opportunitySchema);
const Quotation   = mongoose.model('Quotation',   quotationSchema);
const Order       = mongoose.model('Order',        orderSchema);

module.exports = { Opportunity, Quotation, Order };
