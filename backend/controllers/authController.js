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

// Staff can update only their own sign-in email/password after confirming their current password.
const updateMyAccount = asyncHandler(async (req, res) => {
  const { email, currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+passwordHash');
  if (!user || !user.active) throw new ApiError(401, 'Your account is unavailable. Please sign in again.');

  if (!(await user.comparePassword(currentPassword))) {
    throw new ApiError( currentPassword ?  currentPassword.length ? 401 : 400 : 400, 'Current password is incorrect or missing.');
  }

  if (email !== undefined) {
    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail, _id: { $ne: user._id } });
    if (existing) throw new ApiError(409, 'That email address is already used by another account.');
    user.email = normalizedEmail;
  }

  if (newPassword) await user.setPassword(newPassword);
  await user.save();

  // Refresh the session token so the account remains signed in after the change.
  res.cookie(COOKIE_NAME, signToken(user), cookieOptions());
  res.json({ message: 'Your account details have been updated.', user: user.toJSON() });
});

module.exports = { login, logout, me, updateMyAccount };
