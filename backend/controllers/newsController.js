const News = require('../models/News');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { uniqueSlug } = require('../utils/slug');
const { pick, parseIntSafe, escapeRegex } = require('../utils/helpers');

const WRITABLE = ['title', 'description', 'content', 'image', 'author', 'category', 'status'];

const listNews = asyncHandler(async (req, res) => {
  const filter = {};
  const includeDrafts = Boolean(req.user && req.query.all === 'true');

  if (!includeDrafts) filter.status = 'published';
  if (req.query.category) filter.category = req.query.category;
  if (req.query.status && includeDrafts) filter.status = req.query.status;

  if (req.query.q) {
    const re = new RegExp(escapeRegex(req.query.q), 'i');
    filter.$or = [{ title: re }, { description: re }, { content: re }];
  }

  const limit = includeDrafts ? 300 : parseIntSafe(req.query.limit, 20, 1, 100);

  const news = await News.find(filter).sort({ createdAt: -1 }).limit(limit).lean();

  res.json({ news, count: news.length });
});

const getNewsBySlug = asyncHandler(async (req, res) => {
  const article = await News.findOne({ slug: req.params.slug }).lean();
  if (!article) throw new ApiError(404, 'Article not found.');
  if (article.status !== 'published' && !req.user) throw new ApiError(404, 'Article not found.');

  res.json({ article });
});

const createNews = asyncHandler(async (req, res) => {
  const data = pick(req.body, WRITABLE);
  data.slug = await uniqueSlug(News, data.title);
  if (!data.author) data.author = req.user.fullName;

  const article = await News.create(data);
  res.status(201).json({ message: 'Article created.', article });
});

const updateNews = asyncHandler(async (req, res) => {
  const article = await News.findById(req.params.id);
  if (!article) throw new ApiError(404, 'Article not found.');

  Object.assign(article, pick(req.body, WRITABLE));
  await article.save();

  res.json({ message: 'Article updated.', article });
});

const deleteNews = asyncHandler(async (req, res) => {
  const article = await News.findByIdAndDelete(req.params.id);
  if (!article) throw new ApiError(404, 'Article not found.');
  res.json({ message: 'Article deleted.' });
});

module.exports = {
  listNews,
  getNewsBySlug,
  createNews,
  updateNews,
  deleteNews,
};
