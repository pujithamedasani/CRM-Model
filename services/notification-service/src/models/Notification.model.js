const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    userId:   { type: String, required: true, index: true },
    type:     { type: String, required: true },
    title:    { type: String, required: true },
    message:  { type: String },
    data:     { type: mongoose.Schema.Types.Mixed },
    isRead:   { type: Boolean, default: false },
    readAt:   { type: Date },
  },
  { timestamps: true },
);

notificationSchema.index({ userId: 1, isRead: 1 });
notificationSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
