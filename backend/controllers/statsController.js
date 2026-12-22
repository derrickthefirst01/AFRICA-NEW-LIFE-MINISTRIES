const Program = require('../models/Program');
const Gallery = require('../models/Gallery');
const News = require('../models/News');
const Event = require('../models/Event');
const Message = require('../models/Message');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

const getStats = asyncHandler(async (req, res) => {
  const role = req.user.role;
  const canManageMessages = ['super_admin', 'branch_admin'].includes(role);
  const canManageUsers = role === 'super_admin';

  const [
    programsPublished,
    programsTotal,
    galleryPublished,
    galleryTotal,
    newsPublished,
    newsTotal,
    eventsUpcoming,
    eventsTotal,
    messagesUnread,
    messagesTotal,
    usersActive,
    usersTotal,
    recentMessages,
    recentNews,
    recentEvents,
  ] = await Promise.all([
    Program.countDocuments({ status: 'published' }),
    Program.countDocuments(),
    Gallery.countDocuments({ status: 'published' }),
    Gallery.countDocuments(),
    News.countDocuments({ status: 'published' }),
    News.countDocuments(),
    Event.countDocuments({ status: 'published', date: { $gte: startOfToday() } }),
    Event.countDocuments(),
    canManageMessages ? Message.countDocuments({ read: false, archived: false }) : 0,
    canManageMessages ? Message.countDocuments() : 0,
    canManageUsers ? User.countDocuments({ active: true }) : 0,
    canManageUsers ? User.countDocuments() : 0,
    canManageMessages
      ? Message.find({ archived: false }).sort({ createdAt: -1 }).limit(5).lean()
      : [],
    News.find({ status: 'published' }).sort({ createdAt: -1 }).limit(3).lean(),
    Event.find({ status: 'published', date: { $gte: startOfToday() } })
      .sort({ date: 1 })
      .limit(3)
      .lean(),
  ]);

  res.json({
    stats: {
      programs: { published: programsPublished, total: programsTotal },
      gallery: { published: galleryPublished, total: galleryTotal },
      news: { published: newsPublished, total: newsTotal },
      events: { upcoming: eventsUpcoming, total: eventsTotal },
      messages: canManageMessages ? { unread: messagesUnread, total: messagesTotal } : null,
      users: canManageUsers ? { active: usersActive, total: usersTotal } : null,
      recentMessages,
      recentNews,
      recentEvents,
      chart: [
        { label: 'Programs', value: programsPublished, max: programsTotal },
        { label: 'Gallery', value: galleryPublished, max: galleryTotal },
        { label: 'News', value: newsPublished, max: newsTotal },
        { label: 'Upcoming events', value: eventsUpcoming, max: eventsTotal },
      ],
    },
  });
});

module.exports = { getStats };
