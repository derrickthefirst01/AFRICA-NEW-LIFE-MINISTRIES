const express = require('express');
const { body, param } = require('express-validator');
const Gallery = require('../models/Gallery');
const {
  listGallery,
  createGalleryItem,
  updateGalleryItem,
  deleteGalleryItem,
} = require('../controllers/galleryController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const { requireStaff, requireContentAdmin } = require('../middleware/roleMiddleware');
const validate = require('../middleware/validateMiddleware');

const router = express.Router();

const baseValidators = [
  body('title').trim().notEmpty().withMessage('Title is required.').isLength({ max: 160 }),
  body('imageUrl').trim().notEmpty().withMessage('Image is required.').isLength({ max: 1000 }),
  body('category').isIn(Gallery.CATEGORIES).withMessage('Choose a valid category.'),
  body('description').optional().trim().isLength({ max: 600 }),
  body('status').optional().isIn(['published', 'draft']),
];

router.get('/', optionalAuth, listGallery);
router.post('/', protect, requireStaff, baseValidators, validate, createGalleryItem);
router.put(
  '/:id',
  protect,
  requireStaff,
  param('id').isMongoId().withMessage('Invalid gallery id.'),
  [
    body('title').optional().trim().notEmpty().withMessage('Title cannot be empty.').isLength({ max: 160 }),
    body('imageUrl').optional().trim().notEmpty().withMessage('Image is required.').isLength({ max: 1000 }),
    body('category').optional().isIn(Gallery.CATEGORIES).withMessage('Choose a valid category.'),
    body('description').optional().trim().isLength({ max: 600 }),
    body('status').optional().isIn(['published', 'draft']),
  ],
  validate,
  updateGalleryItem
);
router.delete(
  '/:id',
  protect,
  requireContentAdmin,
  param('id').isMongoId().withMessage('Invalid gallery id.'),
  validate,
  deleteGalleryItem
);

module.exports = router;
