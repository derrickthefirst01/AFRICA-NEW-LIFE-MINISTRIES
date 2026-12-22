const Message = require('../models/Message');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { parseIntSafe, escapeRegex } = require('../utils/helpers');

const createMessage = asyncHandler(async (req, res) => {
  // Honeypot: real visitors never fill this hidden field.
  if (req.body.website) {
    return res.status(201).json({ message: 'Thank you. Your message has been received.' });
  }

  const message = await Message.create({
    fullName: req.body.fullName,
    email: req.body.email,
    phone: req.body.phone || '',
    subject: req.body.subject,
    message: req.body.message,
  });

  res.status(201).json({
    message: 'Thank you. Your message has been received and the branch will respond as soon as possible.',
    id: message._id,
  });
});

const listMessages = asyncHandler(async (req, res) => {
  const filter = {};
  const status = req.query.status || 'active';

  if (status === 'unread') {
    filter.read = false;
    filter.archived = false;
  } else if (status === 'archived') {
    filter.archived = true;
  } else if (status === 'active') {
    filter.archived = false;
  }

  if (req.query.q) {
    const re = new RegExp(escapeRegex(req.query.q), 'i');
    filter.$or = [{ fullName: re }, { email: re }, { subject: re }, { message: re }];
  }

  const limit = parseIntSafe(req.query.limit, 200, 1, 500);
  const messages = await Message.find(filter).sort({ createdAt: -1 }).limit(limit).lean();

  res.json({ messages, count: messages.length });
});

const getMessage = asyncHandler(async (req, res) => {
  const message = await Message.findById(req.params.id).lean();
  if (!message) throw new ApiError(404, 'Message not found.');
  res.json({ message });
});

const updateMessage = asyncHandler(async (req, res) => {
  const message = await Message.findById(req.params.id);
  if (!message) throw new ApiError(404, 'Message not found.');

  if (typeof req.body.read === 'boolean') message.read = req.body.read;
  if (typeof req.body.archived === 'boolean') message.archived = req.body.archived;

  await message.save();
  res.json({ message: 'Message updated.', data: message });
});

const deleteMessage = asyncHandler(async (req, res) => {
  const message = await Message.findByIdAndDelete(req.params.id);
  if (!message) throw new ApiError(404, 'Message not found.');
  res.json({ message: 'Message deleted.' });
});

module.exports = {
  createMessage,
  listMessages,
  getMessage,
  updateMessage,
  deleteMessage,
};
