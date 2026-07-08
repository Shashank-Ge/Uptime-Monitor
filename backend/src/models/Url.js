const mongoose = require('mongoose');

const STATUS = ['UP', 'DOWN'];

const urlSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: [true, 'URL is required'],
      trim: true,
    },
    name: {
      type: String,
      trim: true,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    checkIntervalMinutes: {
      type: Number,
      default: 5,
      min: [1, 'Check interval must be at least 1 minute'],
    },
    status: {
      type: String,
      enum: STATUS,
      default: 'DOWN',
    },
    responseTimeMs: {
      type: Number,
      default: null,
    },
    httpStatusCode: {
      type: Number,
      default: null,
    },
    lastCheckedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

urlSchema.index({ url: 1 }, { unique: true });

module.exports = mongoose.model('Url', urlSchema);
module.exports.STATUS = STATUS;
