const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema({
  street:  String,
  city:    String,
  state:   String,
  pincode: String,
  country: { type: String, default: 'India' },
}, { _id: false });

const customerSchema = new mongoose.Schema(
  {
    name: {
      type:      String,
      required:  [true, 'Customer name is required'],
      trim:      true,
    },
    email: {
      type:      String,
      required:  [true, 'Email is required'],
      lowercase: true,
      trim:      true,
      match:     [/^\S+@\S+\.\S+$/, 'Invalid email'],
    },
    phone:   { type: String, trim: true },
    company: { type: String, trim: true },
    gstin:   { type: String, trim: true, uppercase: true },
    pan:     { type: String, trim: true, uppercase: true },
    website: { type: String },
    type:    { type: String, enum: ['individual', 'company'], default: 'individual' },
    status:  { type: String, enum: ['active', 'inactive', 'prospect'], default: 'active' },
    address: addressSchema,
    billingAddress:  addressSchema,
    shippingAddress: addressSchema,
    tags:        { type: [String], default: [] },
    notes:       { type: String },
    assignedTo:  { type: String },
    source:      { type: String, enum: ['website', 'referral', 'social', 'cold_call', 'other'], default: 'other' },
    creditLimit: { type: Number, default: 0 },
    currency:    { type: String, default: 'INR' },
    avatar:      { type: String },
  },
  { timestamps: true },
);

customerSchema.index({ email: 1 });
customerSchema.index({ name: 'text', company: 'text', email: 'text' });
customerSchema.index({ status: 1 });
customerSchema.index({ assignedTo: 1 });

module.exports = mongoose.model('Customer', customerSchema);
