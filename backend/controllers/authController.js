const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { signToken, cookieOptions, COOKIE_NAME } = require('../middleware/authMiddleware');

const login = asyncHandler(async (req, res) => {
  const { identifier, password } = req.body;
  const normalized = String(identifier).trim().toLowerCase();

  const user = await User.findOne({
    $or: [{ email: normalized }, { username: normalized }],
  }).select('+passwordHash');

  if (!user) throw new ApiError(401, 'Invalid email/username or password.');
  if (!user.active) throw new ApiError(403, 'This account has been deactivated. Contact a super admin.');

  const matches = await user.comparePassword(password);
  if (!matches) throw new ApiError(401, 'Invalid email/username or password.');

  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  const token = signToken(user);
  res.cookie(COOKIE_NAME, token, cookieOptions());

  res.json({
    message: 'Signed in successfully.',
    user: user.toJSON(),
  });
});

const logout = asyncHandler(async (_req, res) => {
  res.clearCookie(COOKIE_NAME, { ...cookieOptions(), maxAge: undefined });
  res.json({ message: 'Signed out successfully.' });
});

const me = asyncHandler(async (req, res) => {
  res.json({ user: req.user.toJSON() });
});

module.exports = { login, logout, me };
