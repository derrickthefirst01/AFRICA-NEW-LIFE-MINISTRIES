const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const COOKIE_NAME = 'anlm_token';

function extractToken(req) {
  if (req.cookies && req.cookies[COOKIE_NAME]) return req.cookies[COOKIE_NAME];

  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) return header.slice(7).trim();

  return null;
}

// Returns the authenticated user or null. Never throws for missing/bad tokens.
async function authenticateRequest(req) {
  const token = extractToken(req);
  if (!token) return null;

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return null;
  }

  const user = await User.findById(payload.sub);
  if (!user || !user.active) return null;

  req.user = user;
  return user;
}

const protect = asyncHandler(async (req, _res, next) => {
  const user = await authenticateRequest(req);
  if (!user) throw new ApiError(401, 'Authentication required. Please sign in again.');
  next();
});

const optionalAuth = async (req, _res, next) => {
  try {
    await authenticateRequest(req);
  } catch {
    // Public requests continue without a user.
  }
  next();
};

function signToken(user) {
  return jwt.sign({ sub: user._id.toString(), role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

function cookieOptions() {
  const isProduction = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  };
}

module.exports = {
  COOKIE_NAME,
  protect,
  optionalAuth,
  signToken,
  cookieOptions,
};
