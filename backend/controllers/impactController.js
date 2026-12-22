const Impact = require('../models/Impact');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { pick } = require('../utils/helpers');

const WRITABLE = ['metricName', 'value', 'description', 'order', 'visible'];

const listImpact = asyncHandler(async (req, res) => {
  const filter = {};
  const includeHidden = Boolean(req.user && req.query.all === 'true');
  if (!includeHidden) filter.visible = true;

  const metrics = await Impact.find(filter).sort({ order: 1, createdAt: 1 }).lean();
  res.json({ metrics, count: metrics.length });
});

const createImpact = asyncHandler(async (req, res) => {
  const metric = await Impact.create(pick(req.body, WRITABLE));
  res.status(201).json({ message: 'Impact metric created.', metric });
});

const updateImpact = asyncHandler(async (req, res) => {
  const metric = await Impact.findById(req.params.id);
  if (!metric) throw new ApiError(404, 'Impact metric not found.');

  Object.assign(metric, pick(req.body, WRITABLE));
  await metric.save();

  res.json({ message: 'Impact metric updated.', metric });
});

const deleteImpact = asyncHandler(async (req, res) => {
  const metric = await Impact.findByIdAndDelete(req.params.id);
  if (!metric) throw new ApiError(404, 'Impact metric not found.');
  res.json({ message: 'Impact metric deleted.' });
});

module.exports = { listImpact, createImpact, updateImpact, deleteImpact };
