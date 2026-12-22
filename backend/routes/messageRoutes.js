const express = require('express');
const rateLimit = require('express-rate-limit');
const { body, param } = require('express-validator');
const {
  createMessage,
  listMessages,
  getMessage,
  updateMessage,
  deleteMessage,
} = require('../controllers/messageController');
const { protect } = require('../middleware/authMiddleware');
const { requireContentAdmin } = require('../middleware/roleMiddleware');
const validate = require('../middleware/validateMiddleware');

const router = express.Router();

const publicMessageLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 6,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many messages sent from this device. Please try again later.' },
});

router.post(
  '/',
  publicMessageLimiter,
  [
    body('fullName').trim().notEmpty().withMessage('Full name is required.').isLength({ min: 2, max: 120 }),
    body('email').trim().isEmail().withMessage('Please enter a valid email address.').isLength({ max: 160 }),
    body('phone').optional().trim().isLength({ max: 40 }),
    body('subject').trim().notEmpty().withMessage('Subject is required.').isLength({ max: 200 }),
    body('message')
      .trim()
      .notEmpty()
      .withMessage('Message is required.')
      .isLength({ min: 10, max: 5000 })
      .withMessage('Message must be between 10 and 5,000 characters.'),
    body('website').optional().isString(),
  ],
  validate,
  createMessage
);

router.get('/', protect, requireContentAdmin, listMessages);
router.get(
  '/:id',
  protect,
  requireContentAdmin,
  param('id').isMongoId().withMessage('Invalid message id.'),
  validate,
  getMessage
);
router.put(
  '/:id',
  protect,
  requireContentAdmin,
  param('id').isMongoId().withMessage('Invalid message id.'),
  [body('read').optional().isBoolean(), body('archived').optional().isBoolean()],
  validate,
  updateMessage
);
router.delete(
  '/:id',
  protect,
  requireContentAdmin,
  param('id').isMongoId().withMessage('Invalid message id.'),
  validate,
  deleteMessage
);

module.exports = router;
