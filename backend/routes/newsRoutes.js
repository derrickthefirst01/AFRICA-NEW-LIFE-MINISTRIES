const express = require('express');
const { body, param } = require('express-validator');
const News = require('../models/News');
const {
  listNews,
  getNewsBySlug,
  createNews,
  updateNews,
  deleteNews,
} = require('../controllers/newsController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const { requireStaff, requireContentAdmin } = require('../middleware/roleMiddleware');
const validate = require('../middleware/validateMiddleware');

const router = express.Router();

const newsValidators = [
  body('title').trim().notEmpty().withMessage('Title is required.').isLength({ max: 180 }),
  body('description').trim().notEmpty().withMessage('Description is required.').isLength({ max: 500 }),
  body('content').trim().notEmpty().withMessage('Content is required.').isLength({ max: 40000 }),
  body('category').isIn(News.CATEGORIES).withMessage('Choose a valid category.'),
  body('author').optional().trim().isLength({ max: 120 }),
  body('image').optional().trim().isLength({ max: 1000 }),
  body('status').optional().isIn(['published', 'draft']),
];

router.get('/', optionalAuth, listNews);
router.post('/', protect, requireStaff, newsValidators, validate, createNews);

router.put(
  '/:id',
  protect,
  requireStaff,
  param('id').isMongoId().withMessage('Invalid article id.'),
  [
    body('title').optional().trim().notEmpty().withMessage('Title cannot be empty.').isLength({ max: 180 }),
    body('description').optional().trim().notEmpty().isLength({ max: 500 }),
    body('content').optional().trim().notEmpty().isLength({ max: 40000 }),
    body('category').optional().isIn(News.CATEGORIES),
    body('author').optional().trim().isLength({ max: 120 }),
    body('image').optional().trim().isLength({ max: 1000 }),
    body('status').optional().isIn(['published', 'draft']),
  ],
  validate,
  updateNews
);

router.delete(
  '/:id',
  protect,
  requireContentAdmin,
  param('id').isMongoId().withMessage('Invalid article id.'),
  validate,
  deleteNews
);

router.get('/:slug', optionalAuth, getNewsBySlug);

module.exports = router;
