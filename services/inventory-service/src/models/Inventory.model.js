const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    sku:         { type: String, unique: true, required: true },
    name:        { type: String, required: true, trim: true },
    description: { type: String },
    category:    { type: String, required: true },
    subCategory: { type: String },
    brand:       { type: String },
    unit:        { type: String, default: 'nos' },
    hsnCode:     { type: String },
    sellingPrice:{ type: Number, required: true, min: 0 },
    costPrice:   { type: Number, default: 0 },
    gstRate:     { type: Number, default: 18 },
    images:      [String],
    isActive:    { type: Boolean, default: true },
    tags:        [String],
  },
  { timestamps: true },
);
productSchema.index({ name: 'text', sku: 'text', category: 'text' });

const stockSchema = new mongoose.Schema(
  {
    productId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    warehouseId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse' },
    quantity:     { type: Number, default: 0 },
    reservedQty:  { type: Number, default: 0 },
    availableQty: { type: Number, default: 0 },
    reorderLevel: { type: Number, default: 10 },
    reorderQty:   { type: Number, default: 50 },
    lastRestockedAt: { type: Date },
  },
  { timestamps: true },
);

stockSchema.pre('save', function (next) {
  this.availableQty = this.quantity - this.reservedQty;
  next();
});

stockSchema.index({ productId: 1, warehouseId: 1 }, { unique: true });

const warehouseSchema = new mongoose.Schema(
  {
    name:        { type: String, required: true },
    code:        { type: String, unique: true },
    address:     { type: String },
    city:        { type: String },
    state:       { type: String },
    gstin:       { type: String },
    isActive:    { type: Boolean, default: true },
    managerId:   { type: String },
  },
  { timestamps: true },
);

const supplierSchema = new mongoose.Schema(
  {
    name:        { type: String, required: true },
    email:       { type: String, lowercase: true },
    phone:       { type: String },
    gstin:       { type: String },
    pan:         { type: String },
    address:     { type: String },
    contactPerson: { type: String },
    paymentTerms:{ type: String },
    status:      { type: String, enum: ['active', 'inactive'], default: 'active' },
    rating:      { type: Number, min: 1, max: 5 },
  },
  { timestamps: true },
);

const poItemSchema = new mongoose.Schema({
  productId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  productName:  String,
  quantity:     { type: Number, required: true },
  unitPrice:    { type: Number, required: true },
  totalPrice:   Number,
}, { _id: true });

const purchaseOrderSchema = new mongoose.Schema(
  {
    poNumber:    { type: String, unique: true },
    supplierId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier', required: true },
    supplierName:{ type: String },
    warehouseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Warehouse' },
    items:       [poItemSchema],
    totalAmount: { type: Number, default: 0 },
    status:      {
      type:    String,
      enum:    ['draft', 'sent', 'confirmed', 'partial', 'received', 'cancelled'],
      default: 'draft',
    },
    expectedDelivery: { type: Date },
    receivedAt:       { type: Date },
    notes:            { type: String },
    createdBy:        { type: String },
  },
  { timestamps: true },
);

purchaseOrderSchema.pre('save', async function (next) {
  if (this.poNumber) return next();
  const count = await this.constructor.countDocuments();
  this.poNumber = `PO-${new Date().getFullYear()}-${String(count + 1).padStart(5, '0')}`;
  next();
});

const Product       = mongoose.model('Product',       productSchema);
const Stock         = mongoose.model('Stock',         stockSchema);
const Warehouse     = mongoose.model('Warehouse',     warehouseSchema);
const Supplier      = mongoose.model('Supplier',      supplierSchema);
const PurchaseOrder = mongoose.model('PurchaseOrder', purchaseOrderSchema);

module.exports = { Product, Stock, Warehouse, Supplier, PurchaseOrder };
