const Gallery = require('../models/Gallery');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { pick, parseIntSafe, escapeRegex } = require('../utils/helpers');

const WRITABLE = ['title', 'imageUrl', 'description', 'category', 'status'];

const listGallery = asyncHandler(async (req, res) => {
  const filter = {};
  const includeDrafts = Boolean(req.user && req.query.all === 'true');

  if (!includeDrafts) filter.status = 'published';
  if (req.query.category) filter.category = req.query.category;
  if (req.query.status && includeDrafts) filter.status = req.query.status;

  if (req.query.q) {
    const re = new RegExp(escapeRegex(req.query.q), 'i');
    filter.$or = [{ title: re }, { description: re }];
  }

  const limit = includeDrafts ? 500 : parseIntSafe(req.query.limit, 60, 1, 100);

  const items = await Gallery.find(filter)
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('uploadedBy', 'fullName')
    .lean();

  res.json({ items, count: items.length });
});

const createGalleryItem = asyncHandler(async (req, res) => {
  const item = await Gallery.create({
    ...pick(req.body, WRITABLE),
    uploadedBy: req.user._id,
  });

  res.status(201).json({ message: 'Photo added to the gallery.', item });
});

const updateGalleryItem = asyncHandler(async (req, res) => {
  const item = await Gallery.findById(req.params.id);
  if (!item) throw new ApiError(404, 'Gallery item not found.');

  Object.assign(item, pick(req.body, WRITABLE));
  await item.save();

  res.json({ message: 'Gallery item updated.', item });
});

const deleteGalleryItem = asyncHandler(async (req, res) => {
  const item = await Gallery.findByIdAndDelete(req.params.id);
  if (!item) throw new ApiError(404, 'Gallery item not found.');
  res.json({ message: 'Gallery item deleted.' });
});

module.exports = {
  listGallery,
  createGalleryItem,
  updateGalleryItem,
  deleteGalleryItem,
};
