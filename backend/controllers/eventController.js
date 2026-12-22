const Event = require('../models/Event');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { pick, parseIntSafe, escapeRegex } = require('../utils/helpers');

const WRITABLE = [
  'title',
  'description',
  'image',
  'date',
  'time',
  'venue',
  'registrationInfo',
  'status',
  'featured',
];

const listEvents = asyncHandler(async (req, res) => {
  const filter = {};
  const includeDrafts = Boolean(req.user && req.query.all === 'true');
  const type = ['upcoming', 'past', 'all'].includes(req.query.type) ? req.query.type : 'upcoming';

  if (!includeDrafts) filter.status = 'published';

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  if (type === 'upcoming') filter.date = { $gte: startOfToday };
  if (type === 'past') filter.date = { $lt: startOfToday };

  if (req.query.q) {
    const re = new RegExp(escapeRegex(req.query.q), 'i');
    filter.$or = [{ title: re }, { venue: re }, { description: re }];
  }

  const sort = type === 'past' ? { date: -1 } : type === 'upcoming' ? { date: 1 } : { date: -1 };
  const limit = includeDrafts ? 500 : parseIntSafe(req.query.limit, 50, 1, 100);

  const events = await Event.find(filter).sort(sort).limit(limit).lean();

  res.json({ events, count: events.length });
});

const createEvent = asyncHandler(async (req, res) => {
  const event = await Event.create(pick(req.body, WRITABLE));
  res.status(201).json({ message: 'Event created.', event });
});

const updateEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) throw new ApiError(404, 'Event not found.');

  Object.assign(event, pick(req.body, WRITABLE));
  await event.save();

  res.json({ message: 'Event updated.', event });
});

const deleteEvent = asyncHandler(async (req, res) => {
  const event = await Event.findByIdAndDelete(req.params.id);
  if (!event) throw new ApiError(404, 'Event not found.');
  res.json({ message: 'Event deleted.' });
});

module.exports = {
  listEvents,
  createEvent,
  updateEvent,
  deleteEvent,
};
