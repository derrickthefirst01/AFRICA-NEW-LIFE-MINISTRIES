const User = require('../models/User');

/**
 * Creates the configured Bugesera branch administrator once.
 * Credentials are supplied only through the hosting environment.
 * Existing accounts are never silently reset or promoted.
 */
async function ensureBranchAdmin() {
  const { BRANCH_ADMIN_NAME, BRANCH_ADMIN_USERNAME, BRANCH_ADMIN_EMAIL, BRANCH_ADMIN_PASSWORD } = process.env;
  const values = [BRANCH_ADMIN_NAME, BRANCH_ADMIN_USERNAME, BRANCH_ADMIN_EMAIL, BRANCH_ADMIN_PASSWORD];

  if (values.every((value) => !value)) {
    console.log('[admin-bootstrap] No branch-admin credentials configured; skipping.');
    return null;
  }

  if (values.some((value) => !value)) {
    throw new Error('Branch-admin bootstrap requires BRANCH_ADMIN_NAME, BRANCH_ADMIN_USERNAME, BRANCH_ADMIN_EMAIL and BRANCH_ADMIN_PASSWORD.');
  }

  const email = BRANCH_ADMIN_EMAIL.trim().toLowerCase();
  const username = BRANCH_ADMIN_USERNAME.trim().toLowerCase();

  const existing = await User.findOne({ $or: [{ email }, { username }] });
  if (existing) {
    console.log('[admin-bootstrap] A matching account already exists; leaving it unchanged.');
    return existing;
  }

  const user = new User({
    fullName: BRANCH_ADMIN_NAME.trim(),
    username,
    email,
    role: 'branch_admin',
    active: true,
  });

  await user.setPassword(BRANCH_ADMIN_PASSWORD);
  await user.save();

  console.log('[admin-bootstrap] Bugesera branch administrator created successfully.');
  return user;
}

module.exports = ensureBranchAdmin;
