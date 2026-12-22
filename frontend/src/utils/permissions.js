export const ROLE_LABELS = {
  super_admin: 'Super Admin',
  branch_admin: 'Branch Admin',
  content_editor: 'Content Editor',
};

export const ROLE_DESCRIPTIONS = {
  super_admin: 'Full access, staff accounts, and website settings.',
  branch_admin: 'Programs, gallery, news, events, impact, and messages.',
  content_editor: 'Gallery uploads, news, and events.',
};

const hasRole = (user, roles) => Boolean(user && roles.includes(user.role));

export const canManageUsers = (user) => hasRole(user, ['super_admin']);
export const canManageSettings = (user) => hasRole(user, ['super_admin']);
export const canManageMessages = (user) => hasRole(user, ['super_admin', 'branch_admin']);
export const canManagePrograms = (user) => hasRole(user, ['super_admin', 'branch_admin']);
export const canManageImpact = (user) => hasRole(user, ['super_admin', 'branch_admin']);
export const canDeleteContent = (user) => hasRole(user, ['super_admin', 'branch_admin']);
export const canEditContent = (user) => hasRole(user, ['super_admin', 'branch_admin', 'content_editor']);
