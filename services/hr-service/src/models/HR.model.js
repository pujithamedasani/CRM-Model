const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema(
  {
    name:        { type: String, required: true, unique: true, trim: true },
    description: { type: String },
    headId:      { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
    budget:      { type: Number, default: 0 },
    location:    { type: String },
    isActive:    { type: Boolean, default: true },
  },
  { timestamps: true },
);

const attendanceSchema = new mongoose.Schema(
  {
    employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
    date:       { type: Date, required: true },
    checkIn:    { type: Date },
    checkOut:   { type: Date },
    status: {
      type:    String,
      enum:    ['present', 'absent', 'late', 'half_day', 'on_leave', 'holiday', 'work_from_home'],
      default: 'present',
    },
    workHours:     { type: Number },
    overtimeHours: { type: Number, default: 0 },
    notes:         { type: String },
    markedBy:      { type: String },
  },
  { timestamps: true },
);

attendanceSchema.pre('save', function (next) {
  if (this.checkIn && this.checkOut) {
    const diff = (this.checkOut - this.checkIn) / (1000 * 60 * 60);
    this.workHours = parseFloat(diff.toFixed(2));
  }
  next();
});

attendanceSchema.index({ employeeId: 1, date: 1 }, { unique: true });
attendanceSchema.index({ date: 1 });

const leaveSchema = new mongoose.Schema(
  {
    employeeId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
    leaveType: {
      type: String,
      enum: ['annual', 'sick', 'casual', 'maternity', 'paternity', 'unpaid', 'other'],
      required: true,
    },
    startDate:   { type: Date, required: true },
    endDate:     { type: Date, required: true },
    totalDays:   { type: Number },
    reason:      { type: String, required: true },
    status: {
      type:    String,
      enum:    ['pending', 'approved', 'rejected', 'cancelled'],
      default: 'pending',
    },
    approvedBy:  { type: String },
    approvedAt:  { type: Date },
    rejectedReason: { type: String },
    attachmentUrl:  { type: String },
  },
  { timestamps: true },
);

leaveSchema.pre('save', function (next) {
  if (this.startDate && this.endDate) {
    const diff = Math.ceil((this.endDate - this.startDate) / (1000 * 60 * 60 * 24)) + 1;
    this.totalDays = diff;
  }
  next();
});

leaveSchema.index({ employeeId: 1 });
leaveSchema.index({ status: 1 });

const payrollSchema = new mongoose.Schema(
  {
    employeeId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
    month:       { type: Number, required: true, min: 1, max: 12 },
    year:        { type: Number, required: true },
    payPeriod:   { type: String },


    basicSalary:   { type: Number, default: 0 },
    hra:           { type: Number, default: 0 },
    allowances:    { type: Number, default: 0 },
    overtimePay:   { type: Number, default: 0 },
    bonus:         { type: Number, default: 0 },
    grossSalary:   { type: Number, default: 0 },


    pfDeduction:   { type: Number, default: 0 },
    esiDeduction:  { type: Number, default: 0 },
    tdsDeduction:  { type: Number, default: 0 },
    loanDeduction: { type: Number, default: 0 },
    leaveDed:      { type: Number, default: 0 },
    totalDeductions:{ type: Number, default: 0 },

    netPay:        { type: Number, default: 0 },
    status: {
      type:    String,
      enum:    ['draft', 'processed', 'paid'],
      default: 'draft',
    },
    paidOn:        { type: Date },
    payslipUrl:    { type: String },
    daysWorked:    { type: Number },
    leaveDays:     { type: Number, default: 0 },
    processedBy:   { type: String },
  },
  { timestamps: true },
);

payrollSchema.index({ employeeId: 1, month: 1, year: 1 }, { unique: true });

const Department = mongoose.model('Department', departmentSchema);
const Attendance  = mongoose.model('Attendance',  attendanceSchema);
const Leave       = mongoose.model('Leave',        leaveSchema);
const Payroll     = mongoose.model('Payroll',      payrollSchema);

module.exports = { Department, Attendance, Leave, Payroll };
