const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema(
  {
    name:    { type: String, required: true, trim: true },
    email:   { type: String, lowercase: true, trim: true },
    phone:   { type: String },
    company: { type: String },
    jobTitle:{ type: String },
    status:  {
      type:    String,
      enum:    ['new', 'contacted', 'qualified', 'unqualified', 'converted'],
      default: 'new',
    },
    source: {
      type:    String,
      enum:    ['website', 'referral', 'social', 'cold_call', 'email', 'event', 'other'],
      default: 'other',
    },
    priority:    { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    estimatedValue: { type: Number, default: 0 },
    currency:    { type: String, default: 'INR' },
    assignedTo:  { type: String },
    notes:       { type: String },
    tags:        { type: [String], default: [] },
    nextFollowUp:{ type: Date },
    convertedAt: { type: Date },
    convertedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
    lostReason:  { type: String },
  },
  { timestamps: true },
);

leadSchema.index({ status: 1 });
leadSchema.index({ assignedTo: 1 });
leadSchema.index({ name: 'text', company: 'text', email: 'text' });

module.exports = mongoose.model('Lead', leadSchema);
