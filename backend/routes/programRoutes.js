const express = require('express');
const { body, param } = require('express-validator');
const Program = require('../models/Program');
const {
  listPrograms,
  getProgram,
  createProgram,
  updateProgram,
  deleteProgram,
} = require('../controllers/programController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const { requireContentAdmin } = require('../middleware/roleMiddleware');
const validate = require('../middleware/validateMiddleware');

const router = express.Router();

const programValidators = [
  body('title').trim().notEmpty().withMessage('Title is required.').isLength({ max: 160 }),
  body('category').isIn(Program.CATEGORIES).withMessage('Choose a valid category.'),
  body('description').trim().notEmpty().withMessage('Description is required.').isLength({ max: 6000 }),
  body('summary').optional().trim().isLength({ max: 300 }),
  body('image').optional().trim().isLength({ max: 1000 }),
  body('status').optional().isIn(['published', 'draft']),
  body('featured').optional().isBoolean(),
  body('order').optional().isInt({ min: 0, max: 999 }),
];

router.get('/', optionalAuth, listPrograms);
router.get('/:idOrSlug', optionalAuth, getProgram);

router.post('/', protect, requireContentAdmin, programValidators, validate, createProgram);
router.put(
  '/:id',
  protect,
  requireContentAdmin,
  param('id').isMongoId().withMessage('Invalid program id.'),
  [
    body('title').optional().trim().notEmpty().withMessage('Title cannot be empty.').isLength({ max: 160 }),
    body('category').optional().isIn(Program.CATEGORIES).withMessage('Choose a valid category.'),
    body('description').optional().trim().notEmpty().isLength({ max: 6000 }),
    body('summary').optional().trim().isLength({ max: 300 }),
    body('image').optional().trim().isLength({ max: 1000 }),
    body('status').optional().isIn(['published', 'draft']),
    body('featured').optional().isBoolean(),
    body('order').optional().isInt({ min: 0, max: 999 }),
  ],
  validate,
  updateProgram
);
router.delete(
  '/:id',
  protect,
  requireContentAdmin,
  param('id').isMongoId().withMessage('Invalid program id.'),
  validate,
  deleteProgram
);

module.exports = router;
