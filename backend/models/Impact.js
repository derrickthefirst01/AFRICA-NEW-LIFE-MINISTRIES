const mongoose = require('mongoose');

const impactSchema = new mongoose.Schema(
  {
    metricName: {
      type: String,
      required: [true, 'Metric name is required'],
      trim: true,
      maxlength: [160, 'Metric name is too long'],
    },
    value: {
      type: String,
      required: [true, 'Metric value is required'],
      trim: true,
      maxlength: [40, 'Metric value is too long'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [600, 'Description is too long'],
      default: '',
    },
    order: {
      type: Number,
      default: 0,
    },
    visible: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  { timestamps: true }
);

impactSchema.index({ visible: 1, order: 1 });

module.exports = mongoose.model('Impact', impactSchema);
