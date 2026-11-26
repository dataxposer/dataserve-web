// Simulated backend. Every function behaves like an HTTP call: it is async,
// authenticates via the stored session token, checks permissions and throws
// ApiError with a status code on failure.
import { getDb, persist, resetDb, uid, hashPassword, slugify, TOKEN_KEY } from './db';
import { catalogFor, introspect, getRows } from './catalogs';
import { runQuery, buildSql, pathParams, QueryError } from './engine';
import { can, canManageMember, assignableRoles, ROLE_INFO, ROLES } from '../lib/permissions';

export class ApiError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

const wait = (ms = 250 + Math.random() * 250) => new Promise((r) => setTimeout(r, ms));
const now = () => new Date().toISOString();
const clone = (v) => structuredClone(v);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function currentUser() {
  const db = getDb();
  const userId = db.sessions[getToken()];
  const user = userId && db.users.find((u) => u.id === userId);
  if (!user) throw new ApiError(401, 'Your session has expired. Please sign in again.');
  return user;
}

function membership(orgId, userId) {
  return getDb().memberships.find((m) => m.orgId === orgId && m.userId === userId);
}

/** Authenticate and authorize for an org. Returns { db, user, member }. */
function authorize(orgId, permission) {
  const db = getDb();
  const user = currentUser();
  const member = membership(orgId, user.id);
  if (!member) throw new ApiError(404, 'Organization not found.');
  if (permission && !can(member.role, permission)) {
    throw new ApiError(403, `Your role (${ROLE_INFO[member.role].label}) does not allow this action.`);
  }
  return { db, user, member };
}

function log(orgId, userId, action, target) {
  getDb().activity.unshift({ id: uid('act'), orgId, userId, action, target, createdAt: now() });
}

const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, createdAt: u.createdAt });

function startSession(userId) {
  const token = uid('tok');
  getDb().sessions[token] = userId;
  persist();
  localStorage.setItem(TOKEN_KEY, token);
}

// ---------------------------------------------------------------- auth

export async function login({ email, password }) {
  await wait();
  const db = getDb();
  const user = db.users.find((u) => u.email.toLowerCase() === String(email).trim().toLowerCase());
  if (!user || user.passwordHash !== hashPassword(password)) {
    throw new ApiError(401, 'Incorrect email or password.');
  }
  startSession(user.id);
  return publicUser(user);
}

export async function signup({ name, email, password }) {
  await wait();
  const db = getDb();
  const fields = {};
  if (!name?.trim()) fields.name = 'Enter your name.';
  if (!EMAIL_RE.test(email ?? '')) fields.email = 'Enter a valid email address.';
  if ((password ?? '').length < 8) fields.password = 'Use at least 8 characters.';
  if (db.users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) fields.email = 'An account with this email already exists.';
  if (Object.keys(fields).length) throw new ApiError(422, 'Please fix the highlighted fields.', fields);
  const user = { id: uid('usr'), name: name.trim(), email: email.trim().toLowerCase(), passwordHash: hashPassword(password), createdAt: now() };
  db.users.push(user);
  startSession(user.id);
  return publicUser(user);
}

export async function logout() {
  const db = getDb();
  delete db.sessions[getToken()];
  persist();
  localStorage.removeItem(TOKEN_KEY);
}

export async function me() {
  await wait(120);
  if (!getToken()) return null;
  const db = getDb();
  let user;
  try {
    user = currentUser();
  } catch {
    localStorage.removeItem(TOKEN_KEY);
    return null;
  }
  const memberships = db.memberships
    .filter((m) => m.userId === user.id)
    .map((m) => ({ role: m.role, joinedAt: m.joinedAt, org: clone(db.orgs.find((o) => o.id === m.orgId)) }))
    .filter((m) => m.org)
    .sort((a, b) => a.org.name.localeCompare(b.org.name));
  const invitations = db.invitations
    .filter((i) => i.email.toLowerCase() === user.email.toLowerCase())
    .map((i) => ({ id: i.id, role: i.role, createdAt: i.createdAt, org: clone(db.orgs.find((o) => o.id === i.orgId)), invitedBy: db.users.find((u) => u.id === i.invitedBy)?.name ?? 'Someone' }))
    .filter((i) => i.org);
  return { user: publicUser(user), memberships, invitations };
}

export async function updateProfile({ name }) {
  await wait();
  const user = currentUser();
  if (!name?.trim()) throw new ApiError(422, 'Name cannot be empty.', { name: 'Enter your name.' });
  user.name = name.trim();
  persist();
  return publicUser(user);
}

export async function changePassword({ current, next }) {
  await wait();
  const user = currentUser();
  if (user.passwordHash !== hashPassword(current)) throw new ApiError(422, 'Current password is incorrect.', { current: 'Current password is incorrect.' });
  if ((next ?? '').length < 8) throw new ApiError(422, 'Use at least 8 characters.', { next: 'Use at least 8 characters.' });
  user.passwordHash = hashPassword(next);
  persist();
}

export async function resetDemo() {
  await wait(300);
  resetDb();
  localStorage.removeItem(TOKEN_KEY);
}

// ---------------------------------------------------------------- organizations

export async function createOrg({ name }) {
  await wait();
  const db = getDb();
  const user = currentUser();
  if (!name?.trim() || name.trim().length < 2) throw new ApiError(422, 'Enter an organization name.', { name: 'Use at least 2 characters.' });
  let slug = slugify(name);
  if (db.orgs.some((o) => o.slug === slug)) slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`;
  const org = { id: uid('org'), name: name.trim(), slug, createdAt: now() };
  db.orgs.push(org);
  db.memberships.push({ id: uid('mem'), orgId: org.id, userId: user.id, role: 'owner', joinedAt: now() });
  log(org.id, user.id, 'created the organization', org.name);
  persist();
  return clone(org);
}

export async function updateOrg(orgId, { name }) {
  await wait();
  const { db, user } = authorize(orgId, 'org.manage');
  if (!name?.trim() || name.trim().length < 2) throw new ApiError(422, 'Enter an organization name.', { name: 'Use at least 2 characters.' });
  const org = db.orgs.find((o) => o.id === orgId);
  log(orgId, user.id, 'renamed the organization', `${org.name} → ${name.trim()}`);
  org.name = name.trim();
  persist();
  return clone(org);
}

export async function deleteOrg(orgId) {
  await wait();
  const { db } = authorize(orgId, 'org.delete');
  for (const key of ['memberships', 'invitations', 'dataSources', 'endpoints', 'apiKeys', 'activity']) {
    db[key] = db[key].filter((x) => x.orgId !== orgId);
  }
  db.orgs = db.orgs.filter((o) => o.id !== orgId);
  persist();
}

export async function leaveOrg(orgId) {
  await wait();
  const { db, user, member } = authorize(orgId);
  if (member.role === 'owner' && db.memberships.filter((m) => m.orgId === orgId && m.role === 'owner').length === 1) {
    throw new ApiError(409, 'You are the only owner. Make someone else an owner before leaving, or delete the organization.');
  }
  db.memberships = db.memberships.filter((m) => m.id !== member.id);
  log(orgId, user.id, 'left the organization', user.name);
  persist();
}

// ---------------------------------------------------------------- members & invitations

export async function listMembers(orgId) {
  await wait();
  const { db } = authorize(orgId);
  return db.memberships
    .filter((m) => m.orgId === orgId)
    .map((m) => ({ id: m.id, role: m.role, joinedAt: m.joinedAt, user: publicUser(db.users.find((u) => u.id === m.userId)) }))
    .sort((a, b) => ROLES.indexOf(a.role) - ROLES.indexOf(b.role) || a.user.name.localeCompare(b.user.name));
}

export async function listInvitations(orgId) {
  await wait();
  const { db } = authorize(orgId);
  return db.invitations
    .filter((i) => i.orgId === orgId)
    .map((i) => ({ ...clone(i), invitedByName: db.users.find((u) => u.id === i.invitedBy)?.name ?? '—', hasAccount: db.users.some((u) => u.email === i.email) }));
}

export async function inviteMember(orgId, { email, role }) {
  await wait();
  const { db, user, member } = authorize(orgId, 'members.manage');
  const clean = String(email ?? '').trim().toLowerCase();
  if (!EMAIL_RE.test(clean)) throw new ApiError(422, 'Enter a valid email address.', { email: 'Enter a valid email address.' });
  if (!assignableRoles(member.role).includes(role)) throw new ApiError(403, `You cannot invite people as ${ROLE_INFO[role]?.label ?? role}.`);
  const existingUser = db.users.find((u) => u.email === clean);
  if (existingUser && membership(orgId, existingUser.id)) throw new ApiError(409, `${existingUser.name} is already a member.`, { email: 'Already a member of this organization.' });
  if (db.invitations.some((i) => i.orgId === orgId && i.email === clean)) throw new ApiError(409, 'This email already has a pending invitation.', { email: 'Already invited.' });
  const inv = { id: uid('inv'), orgId, email: clean, role, invitedBy: user.id, createdAt: now() };
  db.invitations.push(inv);
  log(orgId, user.id, 'invited', `${clean} as ${ROLE_INFO[role].label}`);
  persist();
  return clone(inv);
}

export async function revokeInvitation(orgId, invitationId) {
  await wait();
  const { db, user } = authorize(orgId, 'members.manage');
  const inv = db.invitations.find((i) => i.id === invitationId && i.orgId === orgId);
  if (!inv) throw new ApiError(404, 'Invitation not found.');
  db.invitations = db.invitations.filter((i) => i.id !== invitationId);
  log(orgId, user.id, 'revoked invitation for', inv.email);
  persist();
}

function ownInvitation(invitationId) {
  const db = getDb();
  const user = currentUser();
  const inv = db.invitations.find((i) => i.id === invitationId && i.email.toLowerCase() === user.email.toLowerCase());
  if (!inv) throw new ApiError(404, 'This invitation is no longer available.');
  return { db, user, inv };
}

export async function acceptInvitation(invitationId) {
  await wait();
  const { db, user, inv } = ownInvitation(invitationId);
  if (!membership(inv.orgId, user.id)) {
    db.memberships.push({ id: uid('mem'), orgId: inv.orgId, userId: user.id, role: inv.role, joinedAt: now() });
    log(inv.orgId, user.id, 'joined as', ROLE_INFO[inv.role].label);
  }
  db.invitations = db.invitations.filter((i) => i.id !== invitationId);
  persist();
  return clone(db.orgs.find((o) => o.id === inv.orgId));
}

export async function declineInvitation(invitationId) {
  await wait();
  const { db, inv } = ownInvitation(invitationId);
  db.invitations = db.invitations.filter((i) => i.id !== inv.id);
  persist();
}

export async function changeMemberRole(orgId, membershipId, role) {
  await wait();
  const { db, user, member } = authorize(orgId, 'members.manage');
  const target = db.memberships.find((m) => m.id === membershipId && m.orgId === orgId);
  if (!target) throw new ApiError(404, 'Member not found.');
  if (!canManageMember(member.role, target.role) || !assignableRoles(member.role).includes(role)) {
    throw new ApiError(403, 'Only owners can change an owner, or make someone an owner.');
  }
  if (target.role === 'owner' && role !== 'owner' && db.memberships.filter((m) => m.orgId === orgId && m.role === 'owner').length === 1) {
    throw new ApiError(409, 'An organization needs at least one owner. Promote someone else first.');
  }
  const targetUser = db.users.find((u) => u.id === target.userId);
  log(orgId, user.id, 'changed role of', `${targetUser.name}: ${ROLE_INFO[target.role].label} → ${ROLE_INFO[role].label}`);
  target.role = role;
  persist();
}

export async function removeMember(orgId, membershipId) {
  await wait();
  const { db, user, member } = authorize(orgId, 'members.manage');
  const target = db.memberships.find((m) => m.id === membershipId && m.orgId === orgId);
  if (!target) throw new ApiError(404, 'Member not found.');
  if (target.id === member.id) throw new ApiError(409, 'Use "Leave organization" in settings to remove yourself.');
  if (!canManageMember(member.role, target.role)) throw new ApiError(403, 'Only owners can remove an owner.');
  if (target.role === 'owner' && db.memberships.filter((m) => m.orgId === orgId && m.role === 'owner').length === 1) {
    throw new ApiError(409, 'An organization needs at least one owner.');
  }
  db.memberships = db.memberships.filter((m) => m.id !== membershipId);
  log(orgId, user.id, 'removed member', db.users.find((u) => u.id === target.userId)?.name);
  persist();
}

// ---------------------------------------------------------------- data sources

const publicSource = (ds) => {
  const { catalog: _c, ...rest } = clone(ds);
  return rest;
};

function simulateConnection(config) {
  const host = String(config.host ?? '').trim().toLowerCase();
  if (!host) return { ok: false, message: 'Host is required.' };
  if (/\s/.test(host)) return { ok: false, message: `could not translate host name "${config.host}" to address` };
  if (['localhost', '127.0.0.1', '0.0.0.0', '::1'].includes(host)) {
    return { ok: false, message: `Connection refused at ${host}:${config.port}. DataServe runs in the cloud, so "localhost" points to our servers, not your machine. Use a host reachable from the internet.` };
  }
  if (!config.database?.trim()) return { ok: false, message: 'Database name is required.' };
  if (!config.username?.trim()) return { ok: false, message: 'Username is required.' };
  if (!config.passwordSet && (config.password ?? '').length < 4) {
    return { ok: false, message: `password authentication failed for user "${config.username}"` };
  }
  const port = Number(config.port);
  if (!Number.isInteger(port) || port < 1 || port > 65535) return { ok: false, message: 'Port must be a number between 1 and 65535.' };
  const version = { postgresql: 'PostgreSQL 16.4', mysql: 'MySQL 8.0.39', sqlserver: 'SQL Server 2022', mariadb: 'MariaDB 11.4' }[config.type] ?? 'Unknown';
  return { ok: true, message: `Connected to ${version}`, latencyMs: 18 + Math.floor(Math.random() * 60), tableCount: introspect(catalogFor(config.database)).length };
}

export async function listDataSources(orgId) {
  await wait();
  const { db } = authorize(orgId, 'datasources.view');
  return db.dataSources.filter((d) => d.orgId === orgId).map((ds) => ({
    ...publicSource(ds),
    endpointCount: db.endpoints.filter((e) => e.dataSourceId === ds.id).length,
  }));
}

export async function getDataSource(orgId, id) {
  await wait(150);
  const { db } = authorize(orgId, 'datasources.view');
  const ds = db.dataSources.find((d) => d.id === id && d.orgId === orgId);
  if (!ds) throw new ApiError(404, 'Data source not found.');
  return { ...publicSource(ds), createdByName: db.users.find((u) => u.id === ds.createdBy)?.name ?? '—' };
}

export async function testConnection(orgId, config, existingId) {
  await wait(700 + Math.random() * 500);
  const { db } = authorize(orgId, 'datasources.view');
  const existing = existingId && db.dataSources.find((d) => d.id === existingId && d.orgId === orgId);
  return simulateConnection({ ...config, passwordSet: !!existing && !config.password });
}

export async function createDataSource(orgId, config) {
  await wait(800);
  const { db, user } = authorize(orgId, 'datasources.manage');
  if (!config.name?.trim()) throw new ApiError(422, 'Give the data source a name.', { name: 'Required.' });
  const result = simulateConnection(config);
  if (!result.ok) throw new ApiError(400, `Could not connect: ${result.message}`);
  const catalog = catalogFor(config.database);
  const ds = {
    id: uid('ds'), orgId, name: config.name.trim(), type: config.type, host: config.host.trim(), port: Number(config.port), database: config.database.trim(),
    username: config.username.trim(), passwordSet: true, ssl: !!config.ssl, catalog, status: 'connected', statusMessage: '',
    tables: introspect(catalog), lastSyncedAt: now(), createdBy: user.id, createdAt: now(),
  };
  db.dataSources.push(ds);
  log(orgId, user.id, 'connected data source', ds.name);
  persist();
  return publicSource(ds);
}

export async function updateDataSource(orgId, id, config) {
  await wait(700);
  const { db, user } = authorize(orgId, 'datasources.manage');
  const ds = db.dataSources.find((d) => d.id === id && d.orgId === orgId);
  if (!ds) throw new ApiError(404, 'Data source not found.');
  if (!config.name?.trim()) throw new ApiError(422, 'Give the data source a name.', { name: 'Required.' });
  const result = simulateConnection({ ...config, passwordSet: !config.password });
  if (!result.ok) throw new ApiError(400, `Could not connect: ${result.message}`);
  Object.assign(ds, { name: config.name.trim(), type: config.type, host: config.host.trim(), port: Number(config.port), database: config.database.trim(), username: config.username.trim(), ssl: !!config.ssl, status: 'connected', statusMessage: '' });
  log(orgId, user.id, 'updated connection for', ds.name);
  persist();
  return publicSource(ds);
}

export async function checkDataSource(orgId, id) {
  await wait(700);
  const { db } = authorize(orgId, 'datasources.view');
  const ds = db.dataSources.find((d) => d.id === id && d.orgId === orgId);
  if (!ds) throw new ApiError(404, 'Data source not found.');
  const result = simulateConnection({ ...ds, passwordSet: true });
  ds.status = result.ok ? 'connected' : 'error';
  ds.statusMessage = result.ok ? '' : result.message;
  persist();
  return result;
}

export async function syncSchema(orgId, id) {
  await wait(900);
  const { db, user } = authorize(orgId, 'datasources.manage');
  const ds = db.dataSources.find((d) => d.id === id && d.orgId === orgId);
  if (!ds) throw new ApiError(404, 'Data source not found.');
  // Keep business names and descriptions the team already wrote.
  const fresh = introspect(ds.catalog);
  ds.tables = fresh.map((t) => {
    const old = ds.tables.find((o) => o.name === t.name);
    if (!old) return t;
    return {
      ...t,
      businessName: old.businessName,
      description: old.description || t.description,
      columns: t.columns.map((c) => {
        const oc = old.columns.find((x) => x.name === c.name);
        return oc ? { ...c, businessName: oc.businessName, description: oc.description } : c;
      }),
    };
  });
  ds.lastSyncedAt = now();
  log(orgId, user.id, 'synced schema of', ds.name);
  persist();
  return { tableCount: ds.tables.length };
}

export async function deleteDataSource(orgId, id) {
  await wait();
  const { db, user } = authorize(orgId, 'datasources.manage');
  const ds = db.dataSources.find((d) => d.id === id && d.orgId === orgId);
  if (!ds) throw new ApiError(404, 'Data source not found.');
  const removed = db.endpoints.filter((e) => e.dataSourceId === id).length;
  db.endpoints = db.endpoints.filter((e) => e.dataSourceId !== id);
  db.dataSources = db.dataSources.filter((d) => d.id !== id);
  log(orgId, user.id, 'removed data source', `${ds.name}${removed ? ` and ${removed} endpoint(s)` : ''}`);
  persist();
}

export async function updateMetadata(orgId, id, { table, column, businessName, description }) {
  await wait(200);
  const { db } = authorize(orgId, 'endpoints.manage');
  const ds = db.dataSources.find((d) => d.id === id && d.orgId === orgId);
  const t = ds?.tables.find((x) => x.name === table);
  if (!t) throw new ApiError(404, 'Table not found.');
  const target = column ? t.columns.find((c) => c.name === column) : t;
  if (!target) throw new ApiError(404, 'Column not found.');
  target.businessName = (businessName ?? '').trim();
  target.description = (description ?? '').trim();
  persist();
}

export async function previewRows(orgId, id, table, limit = 25) {
  await wait(300);
  const { db } = authorize(orgId, 'datasources.view');
  const ds = db.dataSources.find((d) => d.id === id && d.orgId === orgId);
  if (!ds) throw new ApiError(404, 'Data source not found.');
  const rows = getRows(ds.catalog, table);
  return { rows: rows.slice(0, limit), total: rows.length };
}

// ---------------------------------------------------------------- endpoints

const summarizeEndpoint = (db, e) => {
  const { requests: _r, ...rest } = clone(e);
  const ds = db.dataSources.find((d) => d.id === e.dataSourceId);
  return { ...rest, dataSourceName: ds?.name ?? 'Deleted source', createdByName: db.users.find((u) => u.id === e.createdBy)?.name ?? '—' };
};

export async function listEndpoints(orgId) {
  await wait();
  const { db } = authorize(orgId, 'endpoints.test');
  return db.endpoints.filter((e) => e.orgId === orgId).map((e) => summarizeEndpoint(db, e)).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getEndpoint(orgId, id) {
  await wait(150);
  const { db } = authorize(orgId, 'endpoints.test');
  const ep = db.endpoints.find((e) => e.id === id && e.orgId === orgId);
  if (!ep) throw new ApiError(404, 'Endpoint not found.');
  return { ...summarizeEndpoint(db, ep), requests: clone(ep.requests), sql: buildSql(ep) };
}

function validateEndpoint(db, orgId, input, id) {
  const fields = {};
  if (!input.name?.trim()) fields.name = 'Give the endpoint a name.';
  const path = String(input.path ?? '').trim();
  if (!/^\/[a-zA-Z0-9_\-/{}]*$/.test(path) || path === '/') fields.path = 'Start with / and use letters, numbers, -, _ and {param}.';
  else if (db.endpoints.some((e) => e.orgId === orgId && e.id !== id && e.path.replace(/\{[^}]+\}/g, '{}') === path.replace(/\{[^}]+\}/g, '{}'))) {
    fields.path = 'Another endpoint already uses this path.';
  }
  const ds = db.dataSources.find((d) => d.id === input.dataSourceId && d.orgId === orgId);
  if (!ds) fields.dataSourceId = 'Choose a data source.';
  if (ds && !ds.tables.some((t) => t.name === input.table)) fields.table = 'Choose a table.';
  if (!input.fields?.length) fields.fields = 'Select at least one field.';
  const aliases = (input.fields ?? []).map((f) => f.alias || f.column);
  const bad = aliases.find((a) => !/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(a));
  if (bad) fields.fields = `"${bad}" is not a valid response name. Use letters, numbers and _.`;
  else if (new Set(aliases).size !== aliases.length) fields.fields = 'Two fields share the same response name.';
  const paramNames = (input.filters ?? []).filter((f) => f.source === 'param').map((f) => f.param);
  if (paramNames.some((p) => !/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(p ?? ''))) fields.filters = 'Parameter names must use letters, numbers and _.';
  if ((input.filters ?? []).some((f) => !f.column)) fields.filters = 'Every filter needs a column.';
  if ((input.filters ?? []).some((f) => f.source === 'fixed' && String(f.value ?? '').trim() === '')) fields.filters = 'Fixed filters need a value.';
  if (input.pagination && paramNames.some((p) => p === 'page' || p === 'page_size')) fields.filters = '"page" and "page_size" are reserved for pagination.';
  const missing = pathParams(path).filter((p) => !paramNames.includes(p));
  if (missing.length && !fields.path) fields.path = `Add a filter that uses the parameter {${missing[0]}}.`;
  if (input.join && (!input.join.table || !input.join.localColumn || !input.join.foreignColumn)) fields.join = 'Complete the join or remove it.';
  const limit = Number(input.limit);
  if (!Number.isInteger(limit) || limit < 1 || limit > 1000) fields.limit = 'Between 1 and 1000.';
  if (Object.keys(fields).length) throw new ApiError(422, 'Please fix the highlighted sections.', fields);
  return ds;
}

const endpointInput = (input) => ({
  name: input.name.trim(),
  description: (input.description ?? '').trim(),
  path: input.path.trim(),
  method: 'GET',
  dataSourceId: input.dataSourceId,
  table: input.table,
  fields: input.fields,
  join: input.join?.table ? input.join : null,
  filters: input.filters,
  sort: input.sort?.column ? input.sort : null,
  limit: Number(input.limit),
  pagination: !!input.pagination,
  access: input.access === 'public' ? 'public' : 'key',
});

export async function createEndpoint(orgId, input) {
  await wait();
  const { db, user } = authorize(orgId, 'endpoints.manage');
  validateEndpoint(db, orgId, input);
  const ep = { id: uid('ep'), orgId, ...endpointInput(input), status: 'active', calls: 0, lastCalledAt: null, requests: [], createdBy: user.id, createdAt: now(), updatedAt: now() };
  db.endpoints.push(ep);
  log(orgId, user.id, 'created endpoint', `GET ${ep.path}`);
  persist();
  return clone(ep);
}

export async function updateEndpoint(orgId, id, input) {
  await wait();
  const { db, user } = authorize(orgId, 'endpoints.manage');
  const ep = db.endpoints.find((e) => e.id === id && e.orgId === orgId);
  if (!ep) throw new ApiError(404, 'Endpoint not found.');
  validateEndpoint(db, orgId, input, id);
  Object.assign(ep, endpointInput(input), { updatedAt: now() });
  log(orgId, user.id, 'updated endpoint', `GET ${ep.path}`);
  persist();
  return clone(ep);
}

export async function setEndpointStatus(orgId, id, status) {
  await wait(200);
  const { db, user } = authorize(orgId, 'endpoints.manage');
  const ep = db.endpoints.find((e) => e.id === id && e.orgId === orgId);
  if (!ep) throw new ApiError(404, 'Endpoint not found.');
  ep.status = status === 'active' ? 'active' : 'disabled';
  ep.updatedAt = now();
  log(orgId, user.id, ep.status === 'active' ? 'enabled endpoint' : 'disabled endpoint', `GET ${ep.path}`);
  persist();
}

export async function deleteEndpoint(orgId, id) {
  await wait();
  const { db, user } = authorize(orgId, 'endpoints.manage');
  const ep = db.endpoints.find((e) => e.id === id && e.orgId === orgId);
  if (!ep) throw new ApiError(404, 'Endpoint not found.');
  db.endpoints = db.endpoints.filter((e) => e.id !== id);
  log(orgId, user.id, 'deleted endpoint', `GET ${ep.path}`);
  persist();
}

/** Dry-run used by the builder preview. Does not count as a call. */
export async function previewEndpoint(orgId, draft) {
  const { db } = authorize(orgId, 'endpoints.test');
  const ds = db.dataSources.find((d) => d.id === draft.dataSourceId && d.orgId === orgId);
  if (!ds || !draft.table) return null;
  try {
    return runQuery({ ...draft, limit: Math.min(Number(draft.limit) || 5, 5), pagination: false }, ds, {}, { lenient: true });
  } catch (e) {
    return { error: e.message };
  }
}

/**
 * Simulates an HTTP request to a generated endpoint.
 * auth: { mode: 'session' } from the console, or { mode: 'key', key } as an external client would send.
 */
export async function invokeEndpoint(orgId, id, { params = {}, auth = { mode: 'session' } }) {
  const started = performance.now();
  await wait(120 + Math.random() * 200);
  const { db, user } = authorize(orgId, 'endpoints.test');
  const ep = db.endpoints.find((e) => e.id === id && e.orgId === orgId);
  if (!ep) throw new ApiError(404, 'Endpoint not found.');
  const ds = db.dataSources.find((d) => d.id === ep.dataSourceId);

  let status = 200;
  let body;
  let caller = `Console (${user.name})`;
  const respond = (s, b) => {
    status = s;
    body = b;
  };

  if (ep.status !== 'active') respond(503, { error: 'endpoint_disabled', message: 'This endpoint is disabled.' });
  else if (ep.access === 'key' && auth.mode === 'key') {
    const key = db.apiKeys.find((k) => k.orgId === orgId && k.secret === String(auth.key ?? '').trim());
    if (!key) respond(401, { error: 'unauthorized', message: 'Missing or invalid X-API-Key header.' });
    else if (key.revokedAt) respond(401, { error: 'unauthorized', message: 'This API key has been revoked.' });
    else {
      key.lastUsedAt = now();
      caller = `API key "${key.name}"`;
    }
  } else if (auth.mode === 'key') {
    caller = 'Anonymous';
  }

  if (!body) {
    if (!ds) respond(502, { error: 'source_unavailable', message: 'The data source for this endpoint was removed.' });
    else if (ds.status === 'error') respond(502, { error: 'source_unavailable', message: 'Could not reach the database.' });
    else {
      try {
        const result = runQuery(ep, ds, params);
        if (pathParams(ep.path).length && !ep.pagination && result.data.length === 0) respond(404, { error: 'not_found', message: 'No matching record.' });
        else respond(200, pathParams(ep.path).length && !ep.pagination ? { data: result.data[0] } : result);
      } catch (e) {
        if (e instanceof QueryError) respond(e.status, { error: 'bad_request', message: e.message });
        else throw e;
      }
    }
  }

  const durationMs = Math.round(performance.now() - started);
  ep.calls += 1;
  ep.lastCalledAt = now();
  ep.requests.unshift({ id: uid('req'), at: now(), status, durationMs, params, caller });
  ep.requests = ep.requests.slice(0, 25);
  persist();
  return { status, durationMs, body };
}

// ---------------------------------------------------------------- API keys

const maskKey = (k) => ({ id: k.id, name: k.name, prefix: `${k.secret.slice(0, 12)}…${k.secret.slice(-4)}`, createdAt: k.createdAt, lastUsedAt: k.lastUsedAt, revokedAt: k.revokedAt });

export async function listApiKeys(orgId) {
  await wait();
  const { db } = authorize(orgId, 'endpoints.test');
  return db.apiKeys
    .filter((k) => k.orgId === orgId)
    .map((k) => ({ ...maskKey(k), createdByName: db.users.find((u) => u.id === k.createdBy)?.name ?? '—' }))
    .sort((a, b) => !!a.revokedAt - !!b.revokedAt || b.createdAt.localeCompare(a.createdAt));
}

export async function createApiKey(orgId, { name }) {
  await wait();
  const { db, user } = authorize(orgId, 'apikeys.manage');
  if (!name?.trim()) throw new ApiError(422, 'Name the key after the app that will use it.', { name: 'Required.' });
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  const secret = `ds_live_${[...bytes].map((b) => b.toString(16).padStart(2, '0')).join('')}`;
  const key = { id: uid('key'), orgId, name: name.trim(), secret, createdBy: user.id, createdAt: now(), lastUsedAt: null, revokedAt: null };
  db.apiKeys.push(key);
  log(orgId, user.id, 'created API key', key.name);
  persist();
  return { ...maskKey(key), secret };
}

export async function revokeApiKey(orgId, id) {
  await wait();
  const { db, user } = authorize(orgId, 'apikeys.manage');
  const key = db.apiKeys.find((k) => k.id === id && k.orgId === orgId);
  if (!key) throw new ApiError(404, 'Key not found.');
  key.revokedAt = now();
  log(orgId, user.id, 'revoked API key', key.name);
  persist();
}

// ---------------------------------------------------------------- activity & overview

export async function listActivity(orgId) {
  await wait();
  const { db } = authorize(orgId, 'activity.view');
  return db.activity
    .filter((a) => a.orgId === orgId)
    .slice(0, 200)
    .map((a) => ({ ...clone(a), userName: db.users.find((u) => u.id === a.userId)?.name ?? 'Former member' }));
}

export async function getOverview(orgId) {
  await wait();
  const { db } = authorize(orgId);
  const endpoints = db.endpoints.filter((e) => e.orgId === orgId);
  return {
    dataSources: db.dataSources.filter((d) => d.orgId === orgId).length,
    endpoints: endpoints.length,
    activeEndpoints: endpoints.filter((e) => e.status === 'active').length,
    totalCalls: endpoints.reduce((s, e) => s + e.calls, 0),
    members: db.memberships.filter((m) => m.orgId === orgId).length,
    pendingInvitations: db.invitations.filter((i) => i.orgId === orgId).length,
    activeKeys: db.apiKeys.filter((k) => k.orgId === orgId && !k.revokedAt).length,
    topEndpoints: [...endpoints].sort((a, b) => b.calls - a.calls).slice(0, 5).map((e) => summarizeEndpoint(db, e)),
  };
}
