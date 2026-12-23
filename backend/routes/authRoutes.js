const express = require('express');
const rateLimit = require('express-rate-limit');
const { body } = require('express-validator');
const { login, logout, me, updateMyAccount } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { message: 'Too many sign-in attempts. Please wait 15 minutes and try again.' },
});

const accountUpdateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many account changes. Please wait 15 minutes and try again.' },
});

router.post(
  '/login',
  loginLimiter,
  [
    body('identifier').trim().notEmpty().withMessage('Email or username is required.'),
    body('password').isString().isLength({ min: 1, max: 200 }).withMessage('Password is required.'),
  ],
  validate,
  login
);

router.post('/logout', logout);
router.get('/me', protect, me);
router.patch(
  '/me',
  protect,
  accountUpdateLimiter,
  [
    body('currentPassword').isString().isLength({ min: 1, max: 128 }).withMessage('Enter your current password.'),
    body('email').optional().trim().isEmail().withMessage('Enter a valid email address.').isLength({ max: 160 }),
    body('newPassword')
      .optional({ values: 'falsy' })
      .isString()
      .isLength({ min: 10, max: 128 })
      .withMessage('New password must be 10–128 characters.')
      .matches(/[A-Za-z]/)
      .withMessage('New password must contain a letter.')
      .matches(/\d/)
      .withMessage('New password must contain a number.'),
  ],
  validate,
  updateMyAccount
);

module.exports = router;
