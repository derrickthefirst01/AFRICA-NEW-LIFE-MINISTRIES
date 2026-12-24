const User = require('../models/User');

/**
 * Ensures the configured Bugesera branch administrator is the existing
 * Super Admin account. Never creates a second user or changes its password.
 * Credentials are supplied only through the hosting environment.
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

  const [byEmail, byUsername] = await Promise.all([
    User.findOne({ email }),
    User.findOne({ username }),
  ]);

  if (byEmail && byUsername && !byEmail._id.equals(byUsername._id)) {
    throw new Error('[admin-bootstrap] Configured branch-admin email and username belong to different accounts. No account was changed.');
  }

  const existing = byEmail || byUsername;
  if (existing) {
    if (existing.email !== email || existing.username !== username) {
      throw new Error('[admin-bootstrap] Configured email and username do not identify the same existing account. No account was changed.');
    }

    if (!existing.active) {
      throw new Error('[admin-bootstrap] The configured branch-admin account is inactive. Activate it deliberately before promotion.');
    }

    if (existing.role !== 'super_admin') {
      existing.role = 'super_admin';
      await existing.save();
      console.log('[admin-bootstrap] Existing Bugesera branch administrator promoted to super_admin. No new user created.');
    } else {
      console.log('[admin-bootstrap] Existing Bugesera account is already super_admin; leaving it unchanged.');
    }
    return existing;
  }

  const user = new User({
    fullName: BRANCH_ADMIN_NAME.trim(),
    username,
    email,
    role: 'super_admin',
    active: true,
  });

  await user.setPassword(BRANCH_ADMIN_PASSWORD);
  await user.save();

  console.log('[admin-bootstrap] Super Admin account created from configured branch-admin credentials.');
  return user;
}

module.exports = ensureBranchAdmin;
