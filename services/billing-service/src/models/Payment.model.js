const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    invoiceId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Invoice', required: true },
    invoiceNumber:{ type: String },
    customerId:   { type: mongoose.Schema.Types.ObjectId, required: true },
    amount:       { type: Number, required: true, min: 0.01 },
    paymentDate:  { type: Date, default: Date.now },
    method:       {
      type: String,
      enum: ['cash', 'bank_transfer', 'upi', 'cheque', 'credit_card', 'debit_card', 'other'],
      required: true,
    },
    transactionId: { type: String },
    utrNumber:     { type: String },
    chequeNumber:  { type: String },
    bankName:      { type: String },
    notes:         { type: String },
    receiptNumber: { type: String, unique: true },
    recordedBy:    { type: String },
  },
  { timestamps: true },
);

paymentSchema.pre('save', async function (next) {
  if (this.receiptNumber) return next();
  const count = await this.constructor.countDocuments();
  const year  = new Date().getFullYear();
  this.receiptNumber = `RCT-${year}-${String(count + 1).padStart(5, '0')}`;
  next();
});

paymentSchema.index({ invoiceId: 1 });
paymentSchema.index({ customerId: 1 });

module.exports = mongoose.model('Payment', paymentSchema);
