const mongoose = require('mongoose');

const PROGRAM_CATEGORIES = [
  'Education',
  'Church Ministry',
  'Health',
  'Community Development',
  'Child Sponsorship',
  'Youth Activities',
];

const programSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [160, 'Title is too long'],
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    category: {
      type: String,
      enum: PROGRAM_CATEGORIES,
      required: [true, 'Category is required'],
      index: true,
    },
    summary: {
      type: String,
      trim: true,
      maxlength: [300, 'Summary is too long'],
      default: '',
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [6000, 'Description is too long'],
    },
    image: {
      type: String,
      trim: true,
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
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

programSchema.index({ status: 1, order: 1, createdAt: -1 });

programSchema.statics.CATEGORIES = PROGRAM_CATEGORIES;

module.exports = mongoose.model('Program', programSchema);
