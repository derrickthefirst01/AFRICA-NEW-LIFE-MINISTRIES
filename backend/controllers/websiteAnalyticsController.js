const WebsiteVisit = require('../models/WebsiteVisit');
const asyncHandler = require('../utils/asyncHandler');

const trackVisit = asyncHandler(async (req, res) => {
  const visitorId = String(req.body.visitorId || '').slice(0, 80);
  const page = String(req.body.page || '/').slice(0, 180);
  const source = String(req.body.source || 'Direct').replace(/[^a-zA-Z0-9 ._-]/g, '').slice(0, 80) || 'Direct';
  const campaign = String(req.body.campaign || '').replace(/[^a-zA-Z0-9 ._-]/g, '').slice(0, 100);
  if (!/^[a-zA-Z0-9_-]{16,80}$/.test(visitorId)) {
    return res.status(400).json({ message: 'Invalid visitor identifier.' });
  }
  if (!page.startsWith('/') || page.startsWith('//')) {
    return res.status(400).json({ message: 'Invalid page path.' });
  }
  const now = new Date();
  const dayKey = now.toISOString().slice(0, 10);
  await WebsiteVisit.create({ visitorId, page, source, campaign, dayKey, visitedAt: now });
  return res.status(202).json({ tracked: true });
});

const getWebsiteAnalytics = asyncHandler(async (req, res) => {
  const allowed = ['super_admin', 'branch_admin'];
  if (!allowed.includes(req.user.role)) {
    return res.status(403).json({ message: 'You do not have permission to view website analytics.' });
  }
  const days = Math.min(90, Math.max(7, Number(req.query.days) || 30));
  const since = new Date();
  since.setDate(since.getDate() - days + 1);
  since.setHours(0, 0, 0, 0);
  const [views, visitors, active, pages, daily, sources, campaigns] = await Promise.all([
    WebsiteVisit.countDocuments({ visitedAt: { $gte: since } }),
    WebsiteVisit.distinct('visitorId', { visitedAt: { $gte: since } }),
    WebsiteVisit.distinct('visitorId', { visitedAt: { $gte: new Date(Date.now() - 5 * 60 * 1000) } }),
    WebsiteVisit.aggregate([
      { $match: { visitedAt: { $gte: since } } },
      { $group: { _id: '$page', views: { $sum: 1 }, visitors: { $addToSet: '$visitorId' } } },
      { $project: { page: '$_id', views: 1, visitors: { $size: '$visitors' } } },
      { $sort: { views: -1 } }, { $limit: 8 },
    ]),
    WebsiteVisit.aggregate([
      { $match: { visitedAt: { $gte: since } } },
      { $group: { _id: '$dayKey', views: { $sum: 1 }, visitors: { $addToSet: '$visitorId' } } },
      { $project: { date: '$_id', views: 1, visitors: { $size: '$visitors' } } },
      { $sort: { date: 1 } },
    ]),
    WebsiteVisit.aggregate([
      { $match: { visitedAt: { $gte: since } } },
      { $group: { _id: '$source', views: { $sum: 1 }, visitors: { $addToSet: '$visitorId' } } },
      { $project: { source: '$_id', views: 1, visitors: { $size: '$visitors' } } },
      { $sort: { views: -1 } }, { $limit: 10 },
    ]),
    WebsiteVisit.aggregate([
      { $match: { visitedAt: { $gte: since }, campaign: { $ne: '' } } },
      { $group: { _id: '$campaign', views: { $sum: 1 }, visitors: { $addToSet: '$visitorId' } } },
      { $project: { campaign: '$_id', views: 1, visitors: { $size: '$visitors' } } },
      { $sort: { views: -1 } }, { $limit: 10 },
    ]),
  ]);
  const allTimeVisitors = await WebsiteVisit.distinct('visitorId');
  res.json({ analytics: {
    periodDays: days, visitors: visitors.length, pageViews: views,
    activeVisitors: active.length, allTimeVisitors: allTimeVisitors.length,
    topPages: pages, daily, sources, campaigns,
    updatedAt: new Date().toISOString(),
  } });
});

module.exports = { trackVisit, getWebsiteAnalytics };
