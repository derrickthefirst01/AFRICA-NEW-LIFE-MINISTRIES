const mongoose = require('mongoose');

const NEWS_CATEGORIES = ['Ministry News', 'Stories', 'Announcements', 'Community', 'Events'];

const newsSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [180, 'Title is too long'],
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [500, 'Description is too long'],
    },
    content: {
      type: String,
      required: [true, 'Content is required'],
      trim: true,
      maxlength: [40000, 'Content is too long'],
    },
    image: {
      type: String,
      trim: true,
      default: '',
    },
    author: {
      type: String,
      trim: true,
      maxlength: [120, 'Author is too long'],
      default: '',
    },
    category: {
      type: String,
      enum: NEWS_CATEGORIES,
      required: [true, 'Category is required'],
      index: true,
    },
    status: {
      type: String,
      enum: ['published', 'draft'],
      default: 'draft',
      index: true,
    },
  },
  { timestamps: true }
);

newsSchema.index({ status: 1, createdAt: -1 });

newsSchema.statics.CATEGORIES = NEWS_CATEGORIES;

module.exports = mongoose.model('News', newsSchema);
