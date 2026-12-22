const express = require('express');
const { body } = require('express-validator');
const { getSettings, updateSettings } = require('../controllers/settingsController');
const { protect } = require('../middleware/authMiddleware');
const { requireSuperAdmin } = require('../middleware/roleMiddleware');
const validate = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', getSettings);

router.put(
  '/',
  protect,
  requireSuperAdmin,
  [
    body('email').optional({ values: 'falsy' }).trim().isEmail().withMessage('Enter a valid email address.'),
    body('phone').optional().trim().isLength({ max: 80 }),
    body('organizationName').optional().trim().isLength({ max: 200 }),
    body('branchName').optional().trim().notEmpty().isLength({ max: 200 }),
    body('address').optional().trim().isLength({ max: 500 }),
    body('social.facebook').optional({ values: 'falsy' }).trim().isURL().withMessage('Facebook link must be a full URL.'),
    body('social.instagram').optional({ values: 'falsy' }).trim().isURL().withMessage('Instagram link must be a full URL.'),
    body('social.youtube').optional({ values: 'falsy' }).trim().isURL().withMessage('YouTube link must be a full URL.'),
    body('social.linkedin').optional({ values: 'falsy' }).trim().isURL().withMessage('LinkedIn link must be a full URL.'),
    body('homepage.headline').optional().trim().isLength({ max: 200 }),
    body('homepage.subheadline').optional().trim().isLength({ max: 2000 }),
    body('homepage.heroImages').optional().isArray({ max: 6 }),
    body('homepage.heroImages.*').optional().isString().isLength({ max: 1000 }),
    body('about.values').optional().isArray({ max: 10 }),
    body('about.leadership').optional().isArray({ max: 20 }),
  ],
  validate,
  updateSettings
);

module.exports = router;
