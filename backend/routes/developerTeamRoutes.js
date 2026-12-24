const express = require('express');
const { body } = require('express-validator');
const { protect } = require('../middleware/authMiddleware');
const { requireContentAdmin } = require('../middleware/roleMiddleware');
const validate = require('../middleware/validateMiddleware');
const controller = require('../controllers/developerTeamController');

const router = express.Router();
router.get('/', controller.getPublicTeam);
router.get('/admin', protect, requireContentAdmin, controller.getAdminTeam);
router.put('/admin', protect, requireContentAdmin, [
  body('title').optional().isString().isLength({ max: 120 }),
  body('intro').optional().isString().isLength({ max: 1000 }),
  body('contactHeading').optional().isString().isLength({ max: 120 }),
  body('members').optional().isArray({ max: 20 }),
], validate, controller.updateTeam);
router.patch('/admin/publish', protect, requireContentAdmin, body('published').isBoolean(), validate, controller.publishTeam);
router.post('/admin/restore', protect, requireContentAdmin, controller.restoreTeam);
router.delete('/admin', protect, requireContentAdmin, controller.permanentlyDeleteTeam);

module.exports = router;
