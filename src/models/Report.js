const mongoose = require('mongoose');

const ReportSchema = new mongoose.Schema(
  {
    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Group',
      required: true,
      index: true,
    },
    reason: {
      type: String,
      required: true,
      enum: ['broken_link', 'adult_nsfw', 'spam', 'hate_speech', 'scam', 'other'],
    },
    details: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
    reporterIp: {
      type: String,
      default: '0.0.0.0',
    },
    status: {
      type: String,
      enum: ['pending', 'reviewed', 'resolved', 'dismissed'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Report', ReportSchema);
