const ApiError = require('../utils/ApiError');

const ALL_STAFF = ['super_admin', 'branch_admin', 'content_editor'];
const CONTENT_ADMINS = ['super_admin', 'branch_admin'];

function requireRole(...roles) {
  const allowed = roles.flat();

  return (req, _res, next) => {
    if (!req.user) return next(new ApiError(401, 'Authentication required.'));

    if (!allowed.includes(req.user.role)) {
      return next(new ApiError(403, 'You do not have permission to perform this action.'));
    }

    next();
  };
}

module.exports = {
  ALL_STAFF,
  CONTENT_ADMINS,
  requireRole,
  requireStaff: requireRole(ALL_STAFF),
  requireContentAdmin: requireRole(CONTENT_ADMINS),
  requireSuperAdmin: requireRole('super_admin'),
};
