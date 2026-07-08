const mongoose = require('mongoose');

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
  },
  {
    timestamps: true,
  }
);

urlSchema.index({ url: 1 }, { unique: true });

module.exports = mongoose.model('Url', urlSchema);
