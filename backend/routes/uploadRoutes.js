const express = require('express');
const rateLimit = require('express-rate-limit');
const { uploadImage } = require('../controllers/uploadController');
const { protect } = require('../middleware/authMiddleware');
const { requireStaff } = require('../middleware/roleMiddleware');
const { uploadSingleImage } = require('../middleware/uploadMiddleware');

const router = express.Router();

const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 80,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Upload limit reached. Please try again later.' },
});

router.post('/', protect, requireStaff, uploadLimiter, uploadSingleImage, uploadImage);

module.exports = router;
