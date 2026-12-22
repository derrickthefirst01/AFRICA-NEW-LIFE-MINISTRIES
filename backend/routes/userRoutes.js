const express = require('express');
const { body, param } = require('express-validator');
const User = require('../models/User');
const { listUsers, createUser, updateUser, deleteUser } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { requireSuperAdmin } = require('../middleware/roleMiddleware');
const validate = require('../middleware/validateMiddleware');

const router = express.Router();

const passwordRule = body('password')
  .isString()
  .isLength({ min: 10, max: 128 })
  .withMessage('Password must be 10–128 characters.')
  .matches(/[A-Za-z]/)
  .withMessage('Password must contain a letter.')
  .matches(/\d/)
  .withMessage('Password must contain a number.');

router.use(protect, requireSuperAdmin);

router.get('/', listUsers);
router.post(
  '/',
  [
    body('fullName').trim().notEmpty().withMessage('Full name is required.').isLength({ max: 120 }),
    body('username')
      .trim()
      .matches(/^[a-z0-9._-]{3,40}$/i)
      .withMessage('Username must be 3–40 characters (letters, numbers, dots, dashes, underscores).'),
    body('email').trim().isEmail().withMessage('A valid email is required.').isLength({ max: 160 }),
    body('role').isIn(User.ROLES).withMessage('Choose a valid role.'),
    passwordRule,
    body('active').optional().isBoolean(),
    body('profileImage').optional().trim().isLength({ max: 1000 }),
  ],
  validate,
  createUser
);
router.put(
  '/:id',
  param('id').isMongoId().withMessage('Invalid user id.'),
  [
    body('fullName').optional().trim().notEmpty().isLength({ max: 120 }),
    body('username')
      .optional()
      .trim()
      .matches(/^[a-z0-9._-]{3,40}$/i)
      .withMessage('Username must be 3–40 characters (letters, numbers, dots, dashes, underscores).'),
    body('email').optional().trim().isEmail().withMessage('A valid email is required.').isLength({ max: 160 }),
    body('role').optional().isIn(User.ROLES).withMessage('Choose a valid role.'),
    body('password')
      .optional()
      .isString()
      .isLength({ min: 10, max: 128 })
      .withMessage('Password must be 10–128 characters.')
      .matches(/[A-Za-z]/)
      .withMessage('Password must contain a letter.')
      .matches(/\d/)
      .withMessage('Password must contain a number.'),
    body('active').optional().isBoolean(),
    body('profileImage').optional().trim().isLength({ max: 1000 }),
  ],
  validate,
  updateUser
);
router.delete(
  '/:id',
  param('id').isMongoId().withMessage('Invalid user id.'),
  validate,
  deleteUser
);

module.exports = router;
