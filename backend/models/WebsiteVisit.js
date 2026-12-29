const mongoose = require('mongoose');

const websiteVisitSchema = new mongoose.Schema({
  visitorId: { type: String, required: true, index: true },
  page: { type: String, required: true, maxlength: 180 },
  source: { type: String, default: 'Direct', maxlength: 80, index: true },
  campaign: { type: String, default: '', maxlength: 100 },
  dayKey: { type: String, required: true, index: true },
  visitedAt: { type: Date, default: Date.now, index: true },
}, { versionKey: false });

websiteVisitSchema.index({ visitorId: 1, dayKey: 1 });
websiteVisitSchema.index({ visitedAt: -1 });

module.exports = mongoose.model('WebsiteVisit', websiteVisitSchema);
