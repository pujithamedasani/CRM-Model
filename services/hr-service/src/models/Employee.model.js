const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema(
  {
    employeeId:  { type: String, unique: true },
    userId:      { type: String },


    firstName:   { type: String, required: true, trim: true },
    lastName:    { type: String, required: true, trim: true },
    email:       { type: String, required: true, unique: true, lowercase: true },
    phone:       { type: String },
    dateOfBirth: { type: Date },
    gender:      { type: String, enum: ['male', 'female', 'other'] },
    bloodGroup:  { type: String },
    avatar:      { type: String },
    address:     {
      street: String, city: String, state: String, pincode: String,
    },


    department:  { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
    designation: { type: String, required: true },
    employeeType:{ type: String, enum: ['full_time', 'part_time', 'contract', 'intern'], default: 'full_time' },
    joiningDate: { type: Date, required: true },
    confirmationDate: { type: Date },
    exitDate:    { type: Date },
    status:      { type: String, enum: ['active', 'inactive', 'on_leave', 'terminated', 'resigned'], default: 'active' },
    reportingTo: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },


    basicSalary: { type: Number, default: 0 },
    hra:         { type: Number, default: 0 },
    allowances:  { type: Number, default: 0 },
    pfNumber:    { type: String },
    esiNumber:   { type: String },
    panNumber:   { type: String },
    aadhaarNumber:{ type: String, select: false },


    bankName:      { type: String },
    accountNumber: { type: String, select: false },
    ifscCode:      { type: String },


    documents: [{
      name: String,
      type: { type: String, enum: ['resume', 'offer_letter', 'id_proof', 'certificate', 'other'] },
      url:  String,
      uploadedAt: { type: Date, default: Date.now },
    }],

    skills:      [String],
    emergencyContact: {
      name:         String,
      relationship: String,
      phone:        String,
    },
  },
  { timestamps: true },
);

employeeSchema.pre('save', async function (next) {
  if (this.employeeId) return next();
  const count = await this.constructor.countDocuments();
  this.employeeId = `EMP-${String(count + 1).padStart(4, '0')}`;
  next();
});

employeeSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

employeeSchema.index({ email: 1 });
employeeSchema.index({ department: 1 });
employeeSchema.index({ status: 1 });
employeeSchema.index({ firstName: 'text', lastName: 'text', email: 'text' });

module.exports = mongoose.model('Employee', employeeSchema);
