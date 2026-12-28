const express = require('express');
const { trackVisit, getWebsiteAnalytics } = require('../controllers/websiteAnalyticsController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();
router.post('/track', trackVisit);
router.get('/', protect, getWebsiteAnalytics);
module.exports = router;
