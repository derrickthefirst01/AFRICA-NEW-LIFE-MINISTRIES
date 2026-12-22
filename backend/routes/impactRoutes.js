const express = require('express');
const { body, param } = require('express-validator');
const {
  listImpact,
  createImpact,
  updateImpact,
  deleteImpact,
} = require('../controllers/impactController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const { requireContentAdmin } = require('../middleware/roleMiddleware');
const validate = require('../middleware/validateMiddleware');

const router = express.Router();

const impactValidators = [
  body('metricName').trim().notEmpty().withMessage('Metric name is required.').isLength({ max: 160 }),
  body('value').trim().notEmpty().withMessage('Metric value is required.').isLength({ max: 40 }),
  body('description').optional().trim().isLength({ max: 600 }),
  body('order').optional().isInt({ min: 0, max: 999 }),
  body('visible').optional().isBoolean(),
];

router.get('/', optionalAuth, listImpact);
router.post('/', protect, requireContentAdmin, impactValidators, validate, createImpact);
router.put(
  '/:id',
  protect,
  requireContentAdmin,
  param('id').isMongoId().withMessage('Invalid impact id.'),
  [
    body('metricName').optional().trim().notEmpty().isLength({ max: 160 }),
    body('value').optional().trim().notEmpty().isLength({ max: 40 }),
    body('description').optional().trim().isLength({ max: 600 }),
    body('order').optional().isInt({ min: 0, max: 999 }),
    body('visible').optional().isBoolean(),
  ],
  validate,
  updateImpact
);
router.delete(
  '/:id',
  protect,
  requireContentAdmin,
  param('id').isMongoId().withMessage('Invalid impact id.'),
  validate,
  deleteImpact
);

module.exports = router;
