import { catalogFor, introspect } from './catalogs';

const DB_KEY = 'dataserve:db:v2';
export const TOKEN_KEY = 'dataserve:token';
export const DEMO_PASSWORD = 'demo1234';

export const uid = (prefix) => `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-3)}`;

// Not real security: the whole backend is simulated in the browser.
export function hashPassword(pw) {
  let h = 2166136261;
  for (const c of `dataserve:${pw}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0).toString(16);
}

export const slugify = (s) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'org';

export const DEMO_ACCOUNTS = [
  { name: 'Amina Uwase', email: 'owner@demo.dataserve.dev', role: 'owner', org: 'Acme Retail' },
  { name: 'Jean Mugisha', email: 'admin@demo.dataserve.dev', role: 'admin', org: 'Acme Retail' },
  { name: 'Eric Habimana', email: 'developer@demo.dataserve.dev', role: 'developer', org: 'Acme Retail' },
  { name: 'Grace Keza', email: 'viewer@demo.dataserve.dev', role: 'viewer', org: 'Acme Retail' },
];

const daysAgo = (n, h = 10) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(h, 15, 0, 0);
  return d.toISOString();
};

function makeSource({ orgId, name, type, host, database, username, createdBy, createdAt }) {
  const catalog = catalogFor(database);
  return {
    id: uid('ds'),
    orgId,
    name,
    type,
    host,
    port: { postgresql: 5432, mysql: 3306, sqlserver: 1433, mariadb: 3306 }[type],
    database,
    username,
    passwordSet: true,
    ssl: true,
    catalog,
    status: 'connected',
    statusMessage: '',
    tables: introspect(catalog),
    lastSyncedAt: createdAt,
    createdBy,
    createdAt,
  };
}

function seed() {
  const users = DEMO_ACCOUNTS.map((a, i) => ({ id: `usr_demo${i + 1}`, name: a.name, email: a.email, passwordHash: hashPassword(DEMO_PASSWORD), createdAt: daysAgo(60 - i) }));
  users.push({ id: 'usr_demo5', name: 'Patrick Niyonzima', email: 'ops@demo.dataserve.dev', passwordHash: hashPassword(DEMO_PASSWORD), createdAt: daysAgo(40) });
  const [owner, admin, dev, viewer, ops] = users;

  const acme = { id: 'org_acme', name: 'Acme Retail', slug: 'acme-retail', createdAt: daysAgo(60) };
  const north = { id: 'org_north', name: 'Northwind Logistics', slug: 'northwind-logistics', createdAt: daysAgo(40) };

  const memberships = [
    { id: uid('mem'), orgId: acme.id, userId: owner.id, role: 'owner', joinedAt: daysAgo(60) },
    { id: uid('mem'), orgId: acme.id, userId: admin.id, role: 'admin', joinedAt: daysAgo(55) },
    { id: uid('mem'), orgId: acme.id, userId: dev.id, role: 'developer', joinedAt: daysAgo(50) },
    { id: uid('mem'), orgId: acme.id, userId: viewer.id, role: 'viewer', joinedAt: daysAgo(30) },
    { id: uid('mem'), orgId: north.id, userId: ops.id, role: 'owner', joinedAt: daysAgo(40) },
    { id: uid('mem'), orgId: north.id, userId: owner.id, role: 'viewer', joinedAt: daysAgo(20) },
  ];

  const invitations = [
    { id: uid('inv'), orgId: acme.id, email: 'analyst@example.com', role: 'viewer', invitedBy: admin.id, createdAt: daysAgo(2) },
    { id: uid('inv'), orgId: north.id, email: dev.email, role: 'developer', invitedBy: ops.id, createdAt: daysAgo(1) },
  ];

  const shop = makeSource({ orgId: acme.id, name: 'Store production', type: 'postgresql', host: 'db.acme-retail.example.com', database: 'store', username: 'dataserve_ro', createdBy: owner.id, createdAt: daysAgo(58) });
  shop.tables.find((t) => t.name === 'customers').businessName = 'Customers';
  const custCols = shop.tables.find((t) => t.name === 'customers').columns;
  custCols.find((c) => c.name === 'created_at').businessName = 'Signup date';
  custCols.find((c) => c.name === 'country').description = 'ISO 3166-1 alpha-2 country code.';
  const people = makeSource({ orgId: acme.id, name: 'People (HR)', type: 'mysql', host: 'hr-db.acme-retail.example.com', database: 'hr_core', username: 'readonly', createdBy: admin.id, createdAt: daysAgo(35) });
  const fleet = makeSource({ orgId: north.id, name: 'Fleet database', type: 'postgresql', host: 'pg.northwind.example.com', database: 'logistics', username: 'api_reader', createdBy: ops.id, createdAt: daysAgo(39) });

  const base = (o) => ({ id: uid('ep'), method: 'GET', description: '', join: null, sort: null, limit: 50, pagination: true, access: 'key', status: 'active', calls: 0, lastCalledAt: null, requests: [], ...o, updatedAt: o.createdAt });
  const endpoints = [
    base({
      orgId: acme.id, dataSourceId: shop.id, name: 'List customers', description: 'Customers with optional status and country filters.', path: '/customers', table: 'customers',
      fields: ['id', 'first_name', 'last_name', 'email', 'country', 'status', 'created_at'].map((c) => ({ table: 'customers', column: c, alias: c === 'created_at' ? 'signed_up_at' : c })),
      filters: [
        { id: uid('f'), table: 'customers', column: 'status', operator: 'eq', source: 'param', param: 'status', value: '', required: false },
        { id: uid('f'), table: 'customers', column: 'country', operator: 'eq', source: 'param', param: 'country', value: '', required: false },
      ],
      sort: { table: 'customers', column: 'created_at', direction: 'desc' }, calls: 1284, lastCalledAt: daysAgo(0, 9), createdBy: dev.id, createdAt: daysAgo(52),
    }),
    base({
      orgId: acme.id, dataSourceId: shop.id, name: 'Get customer', description: 'A single customer by id.', path: '/customers/{id}', table: 'customers', pagination: false, limit: 1,
      fields: ['id', 'first_name', 'last_name', 'email', 'country', 'status'].map((c) => ({ table: 'customers', column: c, alias: c })),
      filters: [{ id: uid('f'), table: 'customers', column: 'id', operator: 'eq', source: 'param', param: 'id', value: '', required: true }],
      calls: 642, lastCalledAt: daysAgo(1, 16), createdBy: dev.id, createdAt: daysAgo(50),
    }),
    base({
      orgId: acme.id, dataSourceId: shop.id, name: 'Orders with customer', description: 'Paid orders joined with the customer who placed them.', path: '/orders', table: 'orders',
      fields: [
        { table: 'orders', column: 'id', alias: 'order_id' }, { table: 'orders', column: 'total_amount', alias: 'total' }, { table: 'orders', column: 'currency', alias: 'currency' },
        { table: 'orders', column: 'status', alias: 'status' }, { table: 'orders', column: 'created_at', alias: 'placed_at' },
        { table: 'customers', column: 'email', alias: 'customer_email' }, { table: 'customers', column: 'country', alias: 'customer_country' },
      ],
      join: { type: 'left', table: 'customers', localColumn: 'customer_id', foreignColumn: 'id' },
      filters: [
        { id: uid('f'), table: 'orders', column: 'status', operator: 'in', source: 'fixed', param: '', value: 'paid,shipped,delivered', required: false },
        { id: uid('f'), table: 'orders', column: 'total_amount', operator: 'gte', source: 'param', param: 'min_total', value: '', required: false },
      ],
      sort: { table: 'orders', column: 'created_at', direction: 'desc' }, calls: 3410, lastCalledAt: daysAgo(0, 11), createdBy: owner.id, createdAt: daysAgo(45),
    }),
    base({
      orgId: acme.id, dataSourceId: shop.id, name: 'Product catalog', description: 'Public list of active products.', path: '/products', table: 'products', access: 'public',
      fields: ['id', 'sku', 'name', 'category', 'price'].map((c) => ({ table: 'products', column: c, alias: c })),
      filters: [
        { id: uid('f'), table: 'products', column: 'is_active', operator: 'eq', source: 'fixed', param: '', value: 'true', required: false },
        { id: uid('f'), table: 'products', column: 'category', operator: 'eq', source: 'param', param: 'category', value: '', required: false },
      ],
      sort: { table: 'products', column: 'name', direction: 'asc' }, calls: 8920, lastCalledAt: daysAgo(0, 12), createdBy: dev.id, createdAt: daysAgo(40),
    }),
    base({
      orgId: acme.id, dataSourceId: people.id, name: 'Employee directory', description: 'Active employees and their department.', path: '/employees', table: 'employees', status: 'disabled',
      fields: [{ table: 'employees', column: 'id', alias: 'id' }, { table: 'employees', column: 'full_name', alias: 'name' }, { table: 'employees', column: 'job_title', alias: 'title' }, { table: 'departments', column: 'name', alias: 'department' }],
      join: { type: 'left', table: 'departments', localColumn: 'department_id', foreignColumn: 'id' },
      filters: [{ id: uid('f'), table: 'employees', column: 'status', operator: 'eq', source: 'fixed', param: '', value: 'active', required: false }],
      calls: 77, lastCalledAt: daysAgo(9), createdBy: admin.id, createdAt: daysAgo(30),
    }),
    base({
      orgId: north.id, dataSourceId: fleet.id, name: 'Track shipment', description: 'Look up a shipment by tracking number.', path: '/shipments/{tracking_number}', table: 'shipments', pagination: false, limit: 1, access: 'public',
      fields: ['tracking_number', 'status', 'destination_city', 'shipped_at'].map((c) => ({ table: 'shipments', column: c, alias: c })).concat([{ table: 'carriers', column: 'name', alias: 'carrier' }]),
      join: { type: 'left', table: 'carriers', localColumn: 'carrier_id', foreignColumn: 'id' },
      filters: [{ id: uid('f'), table: 'shipments', column: 'tracking_number', operator: 'eq', source: 'param', param: 'tracking_number', value: '', required: true }],
      calls: 15230, lastCalledAt: daysAgo(0, 13), createdBy: ops.id, createdAt: daysAgo(38),
    }),
  ];

  const apiKeys = [
    { id: uid('key'), orgId: acme.id, name: 'Storefront backend', secret: 'ds_live_4f8a2c91b7e04d1a9c3e5f60', createdBy: dev.id, createdAt: daysAgo(44), lastUsedAt: daysAgo(0, 11), revokedAt: null },
    { id: uid('key'), orgId: acme.id, name: 'Reporting job', secret: 'ds_live_9b1d7e33c2a84f05b6d8e1aa', createdBy: admin.id, createdAt: daysAgo(20), lastUsedAt: daysAgo(3), revokedAt: null },
    { id: uid('key'), orgId: acme.id, name: 'Old mobile app', secret: 'ds_live_00c3a5d9e7f14b2896a0b4cc', createdBy: owner.id, createdAt: daysAgo(57), lastUsedAt: daysAgo(25), revokedAt: daysAgo(15) },
  ];

  const act = (orgId, userId, action, target, at) => ({ id: uid('act'), orgId, userId, action, target, createdAt: at });
  const activity = [
    act(acme.id, owner.id, 'created the organization', 'Acme Retail', daysAgo(60)),
    act(acme.id, owner.id, 'connected data source', 'Store production', daysAgo(58)),
    act(acme.id, owner.id, 'added member', `${admin.name} as Admin`, daysAgo(55)),
    act(acme.id, admin.id, 'added member', `${dev.name} as Developer`, daysAgo(50)),
    act(acme.id, dev.id, 'created endpoint', 'GET /customers', daysAgo(52)),
    act(acme.id, owner.id, 'created endpoint', 'GET /orders', daysAgo(45)),
    act(acme.id, dev.id, 'created API key', 'Storefront backend', daysAgo(44)),
    act(acme.id, admin.id, 'connected data source', 'People (HR)', daysAgo(35)),
    act(acme.id, admin.id, 'added member', `${viewer.name} as Viewer`, daysAgo(30)),
    act(acme.id, owner.id, 'revoked API key', 'Old mobile app', daysAgo(15)),
    act(acme.id, admin.id, 'disabled endpoint', 'GET /employees', daysAgo(9)),
    act(acme.id, admin.id, 'invited', 'analyst@example.com as Viewer', daysAgo(2)),
    act(north.id, ops.id, 'created the organization', 'Northwind Logistics', daysAgo(40)),
    act(north.id, ops.id, 'connected data source', 'Fleet database', daysAgo(39)),
    act(north.id, ops.id, 'invited', `${dev.email} as Developer`, daysAgo(1)),
  ];

  return { users, orgs: [acme, north], memberships, invitations, dataSources: [shop, people, fleet], endpoints, apiKeys, activity, sessions: {} };
}

let db = null;

export function getDb() {
  if (db) return db;
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) db = JSON.parse(raw);
  } catch {
    db = null;
  }
  if (!db) {
    db = seed();
    persist();
  }
  return db;
}

export function persist() {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch {
    // Storage full or blocked: keep working in memory.
  }
}

export function resetDb() {
  db = seed();
  persist();
}
