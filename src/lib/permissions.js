export const ROLES = ['owner', 'admin', 'developer', 'viewer'];

export const ROLE_INFO = {
  owner: {
    label: 'Owner',
    summary: 'Full control of the organization.',
    description: 'Everything an admin can do, plus managing other owners and deleting the organization.',
  },
  admin: {
    label: 'Admin',
    summary: 'Manages people, data sources and endpoints.',
    description: 'Invites members, changes roles (except owners), connects databases and manages every endpoint.',
  },
  developer: {
    label: 'Developer',
    summary: 'Builds endpoints and manages API keys.',
    description: 'Creates and edits endpoints and API keys. Can browse data sources but not change their credentials.',
  },
  viewer: {
    label: 'Viewer',
    summary: 'Read-only access.',
    description: 'Browses data sources and endpoints and can send test requests from the console.',
  },
};

export const PERMISSIONS = [
  { key: 'datasources.view', label: 'Browse data sources, tables and sample rows', roles: ['owner', 'admin', 'developer', 'viewer'] },
  { key: 'endpoints.test', label: 'View endpoints and send test requests', roles: ['owner', 'admin', 'developer', 'viewer'] },
  { key: 'endpoints.manage', label: 'Create, edit, disable and delete endpoints', roles: ['owner', 'admin', 'developer'] },
  { key: 'apikeys.manage', label: 'Create and revoke API keys', roles: ['owner', 'admin', 'developer'] },
  { key: 'datasources.manage', label: 'Connect, edit and remove data sources', roles: ['owner', 'admin'] },
  { key: 'members.manage', label: 'Invite members, change roles, remove members', roles: ['owner', 'admin'] },
  { key: 'activity.view', label: 'View the activity log', roles: ['owner', 'admin'] },
  { key: 'org.manage', label: 'Rename the organization', roles: ['owner', 'admin'] },
  { key: 'owners.manage', label: 'Promote or remove owners', roles: ['owner'] },
  { key: 'org.delete', label: 'Delete the organization', roles: ['owner'] },
];

export function can(role, permission) {
  return !!PERMISSIONS.find((p) => p.key === permission)?.roles.includes(role);
}

/** Roles that `actorRole` is allowed to hand out. */
export function assignableRoles(actorRole) {
  if (actorRole === 'owner') return ROLES;
  if (actorRole === 'admin') return ['admin', 'developer', 'viewer'];
  return [];
}

/** Whether `actorRole` may change or remove a member who currently has `targetRole`. */
export function canManageMember(actorRole, targetRole) {
  if (!can(actorRole, 'members.manage')) return false;
  if (targetRole === 'owner') return can(actorRole, 'owners.manage');
  return true;
}
