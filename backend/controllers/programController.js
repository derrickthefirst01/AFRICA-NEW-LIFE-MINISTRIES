const Program = require('../models/Program');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { uniqueSlug } = require('../utils/slug');
const { pick, parseIntSafe, escapeRegex } = require('../utils/helpers');

const WRITABLE = ['title', 'category', 'summary', 'description', 'image', 'status', 'featured', 'order'];

const isAdminRequest = (req) => Boolean(req.user && req.query.all === 'true');

const listPrograms = asyncHandler(async (req, res) => {
  const filter = {};

  if (!isAdminRequest(req)) filter.status = 'published';
  if (req.query.category) filter.category = req.query.category;
  if (req.query.featured === 'true') filter.featured = true;

  if (req.query.q) {
    const re = new RegExp(escapeRegex(req.query.q), 'i');
    filter.$or = [{ title: re }, { summary: re }, { description: re }];
  }

  const limit = isAdminRequest(req) ? 500 : parseIntSafe(req.query.limit, 100, 1, 100);

  const programs = await Program.find(filter)
    .sort({ order: 1, createdAt: -1 })
    .limit(limit)
    .lean();

  res.json({ programs, count: programs.length });
});

const getProgram = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;
  const filter = /^[a-f\d]{24}$/i.test(idOrSlug) ? { _id: idOrSlug } : { slug: idOrSlug };
  const program = await Program.findOne(filter).lean();

  if (!program) throw new ApiError(404, 'Program not found.');
  if (program.status !== 'published' && !req.user) throw new ApiError(404, 'Program not found.');

  res.json({ program });
});

const createProgram = asyncHandler(async (req, res) => {
  const data = pick(req.body, WRITABLE);
  data.slug = await uniqueSlug(Program, data.title);
  const program = await Program.create(data);
  res.status(201).json({ message: 'Program created.', program });
});

const updateProgram = asyncHandler(async (req, res) => {
  const program = await Program.findById(req.params.id);
  if (!program) throw new ApiError(404, 'Program not found.');

  Object.assign(program, pick(req.body, WRITABLE));
  await program.save();

  res.json({ message: 'Program updated.', program });
});

const deleteProgram = asyncHandler(async (req, res) => {
  const program = await Program.findByIdAndDelete(req.params.id);
  if (!program) throw new ApiError(404, 'Program not found.');
  res.json({ message: 'Program deleted.' });
});

module.exports = {
  listPrograms,
  getProgram,
  createProgram,
  updateProgram,
  deleteProgram,
};
