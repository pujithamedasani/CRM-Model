const mongoose = require('mongoose');

const roleSchema = new mongoose.Schema(
  {
    name: {
      type:     String,
      required: [true, 'Role name is required'],
      unique:   true,
      trim:     true,
      lowercase: true,
    },
    displayName: {
      type:     String,
      required: true,
    },
    description: {
      type: String,
    },
    permissions: {
      type:    [String],
      default: [],
    },
    isSystem: {
      type:    Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

roleSchema.index({ name: 1 });

module.exports = mongoose.model('Role', roleSchema);
