const mongoose = require('mongoose');

const GroupSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Group title is required'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: '',
    },
    platform: {
      type: String,
      required: [true, 'Platform is required'],
      enum: ['whatsapp', 'telegram', 'instagram', 'facebook', 'snapchat'],
      lowercase: true,
      index: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
      index: true,
    },
    inviteUrl: {
      type: String,
      required: [true, 'Invite URL is required'],
      unique: true,
      trim: true,
      index: true,
    },
    country: {
      type: String,
      default: 'Global',
      trim: true,
      uppercase: true,
    },
    language: {
      type: String,
      default: 'English',
      trim: true,
    },
    rules: {
      type: String,
      trim: true,
      default: 'Respect all members. No spam or NSFW content.',
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    clicksCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    status: {
      type: String,
      enum: ['active', 'pending', 'flagged', 'expired'],
      default: 'active',
      index: true,
    },
    reportedCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    addedBy: {
      type: String,
      default: 'Anonymous',
    },
    addedByIp: {
      type: String,
      default: '0.0.0.0',
    },
  },
  { timestamps: true }
);

// Compound index for fast filtering, search, and sorting
GroupSchema.index({ status: 1, isFeatured: -1, clicksCount: -1 });
GroupSchema.index({ title: 'text', description: 'text' });

module.exports = mongoose.model('Group', GroupSchema);
