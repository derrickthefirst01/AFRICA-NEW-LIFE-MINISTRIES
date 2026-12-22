const mongoose = require('mongoose');

const GALLERY_CATEGORIES = ['Church', 'Children', 'Education', 'Community', 'Events', 'Projects'];

const gallerySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [160, 'Title is too long'],
    },
    imageUrl: {
      type: String,
      required: [true, 'Image is required'],
      trim: true,
      maxlength: [1000, 'Image URL is too long'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [600, 'Description is too long'],
      default: '',
    },
    category: {
      type: String,
      enum: GALLERY_CATEGORIES,
      required: [true, 'Category is required'],
      index: true,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    status: {
      type: String,
      enum: ['published', 'draft'],
      default: 'published',
      index: true,
    },
  },
  { timestamps: true }
);

gallerySchema.index({ status: 1, category: 1, createdAt: -1 });

gallerySchema.statics.CATEGORIES = GALLERY_CATEGORIES;

module.exports = mongoose.model('Gallery', gallerySchema);
