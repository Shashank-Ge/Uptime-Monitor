const mongoose = require('mongoose');
const { STATUS } = require('./Url');

const healthCheckSchema = new mongoose.Schema(
  {
    url: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Url',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: STATUS,
      required: true,
    },
    responseTimeMs: {
      type: Number,
      default: null,
    },
    httpStatusCode: {
      type: Number,
      default: null,
    },
    checkedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

healthCheckSchema.index({ url: 1, checkedAt: -1 });

module.exports = mongoose.model('HealthCheck', healthCheckSchema);
