const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
      maxlength: [180, 'Title is too long'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [5000, 'Description is too long'],
    },
    image: {
      type: String,
      trim: true,
      default: '',
    },
    date: {
      type: Date,
      required: [true, 'Event date is required'],
      index: true,
    },
    time: {
      type: String,
      trim: true,
      maxlength: [80, 'Time is too long'],
      default: '',
    },
    venue: {
      type: String,
      trim: true,
      maxlength: [240, 'Venue is too long'],
      default: '',
    },
    registrationInfo: {
      type: String,
      trim: true,
      maxlength: [1000, 'Registration information is too long'],
      default: '',
    },
    status: {
      type: String,
      enum: ['published', 'draft'],
      default: 'draft',
      index: true,
    },
    featured: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

eventSchema.index({ status: 1, date: 1 });

module.exports = mongoose.model('Event', eventSchema);
