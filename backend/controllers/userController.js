const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { escapeRegex } = require('../utils/helpers');

const PUBLIC_FIELDS = 'fullName username email role profileImage active lastLoginAt createdAt updatedAt';

async function assertOtherSuperAdmin(userId) {
  const remaining = await User.countDocuments({
    role: 'super_admin',
    active: true,
    _id: { $ne: userId },
  });

  if (remaining < 1) {
    throw new ApiError(400, 'At least one active super admin account must remain.');
  }
}

const listUsers = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.query.role) filter.role = req.query.role;
  if (req.query.q) {
    const re = new RegExp(escapeRegex(req.query.q), 'i');
    filter.$or = [{ fullName: re }, { username: re }, { email: re }];
  }

  const users = await User.find(filter).select(PUBLIC_FIELDS).sort({ createdAt: 1 }).lean();
  res.json({ users, count: users.length });
});

const createUser = asyncHandler(async (req, res) => {
  const { fullName, username, email, role, password, profileImage, active } = req.body;

  const user = new User({
    fullName,
    username,
    email,
    role: role || 'content_editor',
    profileImage: profileImage || '',
    active: active !== false,
  });

  await user.setPassword(password);
  await user.save();

  res.status(201).json({ message: 'Staff account created.', user: user.toJSON() });
});

const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found.');

  const isSelf = user._id.equals(req.user._id);

  if (isSelf && req.body.role && req.body.role !== user.role) {
    throw new ApiError(400, 'You cannot change your own role.');
  }
  if (isSelf && req.body.active === false) {
    throw new ApiError(400, 'You cannot deactivate your own account.');
  }

  const losesSuperAdmin =
    user.role === 'super_admin' &&
    ((req.body.role && req.body.role !== 'super_admin') || req.body.active === false);

  if (losesSuperAdmin) await assertOtherSuperAdmin(user._id);

  for (const field of ['fullName', 'username', 'email', 'role', 'profileImage']) {
    if (req.body[field] !== undefined) user[field] = req.body[field];
  }
  if (typeof req.body.active === 'boolean') user.active = req.body.active;

  if (req.body.password) await user.setPassword(req.body.password);

  await user.save();
  res.json({ message: 'Staff account updated.', user: user.toJSON() });
});

const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found.');

  if (user._id.equals(req.user._id)) {
    throw new ApiError(400, 'You cannot delete your own account.');
  }

  if (user.role === 'super_admin') await assertOtherSuperAdmin(user._id);

  await user.deleteOne();
  res.json({ message: 'Staff account deleted.' });
});

module.exports = { listUsers, createUser, updateUser, deleteUser };
