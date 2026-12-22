const express = require('express');
const { body, param } = require('express-validator');
const {
  listEvents,
  createEvent,
  updateEvent,
  deleteEvent,
} = require('../controllers/eventController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const { requireStaff, requireContentAdmin } = require('../middleware/roleMiddleware');
const validate = require('../middleware/validateMiddleware');

const router = express.Router();

const eventValidators = [
  body('title').trim().notEmpty().withMessage('Event title is required.').isLength({ max: 180 }),
  body('description').trim().notEmpty().withMessage('Description is required.').isLength({ max: 5000 }),
  body('date').isISO8601().withMessage('A valid event date is required.'),
  body('time').optional().trim().isLength({ max: 80 }),
  body('venue').optional().trim().isLength({ max: 240 }),
  body('registrationInfo').optional().trim().isLength({ max: 1000 }),
  body('image').optional().trim().isLength({ max: 1000 }),
  body('status').optional().isIn(['published', 'draft']),
  body('featured').optional().isBoolean(),
];

router.get('/', optionalAuth, listEvents);

router.post('/', protect, requireStaff, eventValidators, validate, createEvent);
router.put(
  '/:id',
  protect,
  requireStaff,
  param('id').isMongoId().withMessage('Invalid event id.'),
  [
    body('title').optional().trim().notEmpty().withMessage('Event title cannot be empty.').isLength({ max: 180 }),
    body('description').optional().trim().notEmpty().isLength({ max: 5000 }),
    body('date').optional().isISO8601().withMessage('A valid event date is required.'),
    body('time').optional().trim().isLength({ max: 80 }),
    body('venue').optional().trim().isLength({ max: 240 }),
    body('registrationInfo').optional().trim().isLength({ max: 1000 }),
    body('image').optional().trim().isLength({ max: 1000 }),
    body('status').optional().isIn(['published', 'draft']),
    body('featured').optional().isBoolean(),
  ],
  validate,
  updateEvent
);
router.delete(
  '/:id',
  protect,
  requireContentAdmin,
  param('id').isMongoId().withMessage('Invalid event id.'),
  validate,
  deleteEvent
);

module.exports = router;
