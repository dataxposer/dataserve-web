// Sample databases used by the in-browser mock backend.
// When a data source is connected, its schema is "introspected" from one of
// these catalogs and rows are generated deterministically from a seed.

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FIRST = ['Aline', 'Brian', 'Chantal', 'David', 'Esther', 'Felix', 'Grace', 'Henri', 'Irene', 'Joseph', 'Keza', 'Liam', 'Maria', 'Noah', 'Olivia', 'Patrick', 'Ruth', 'Samuel', 'Teta', 'Umar', 'Vanessa', 'Wesley', 'Yvonne', 'Zaid'];
const LAST = ['Mugisha', 'Uwase', 'Smith', 'Okafor', 'Garcia', 'Niyonzima', 'Chen', 'Kamau', 'Dubois', 'Ishimwe', 'Mensah', 'Silva', 'Novak', 'Haddad'];
const COUNTRIES = ['RW', 'KE', 'UG', 'TZ', 'US', 'FR', 'DE', 'NG', 'ZA', 'GB'];
const CITIES = ['Kigali', 'Nairobi', 'Kampala', 'Dar es Salaam', 'Lagos', 'Johannesburg', 'Paris', 'Berlin', 'London', 'New York'];

const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
const int = (r, min, max) => min + Math.floor(r() * (max - min + 1));
const money = (r, min, max) => Math.round((min + r() * (max - min)) * 100) / 100;
const date = (r, from = '2025-01-01', days = 680) => {
  const d = new Date(from);
  d.setUTCDate(d.getUTCDate() + int(r, 0, days));
  return d.toISOString().slice(0, 10);
};
const timestamp = (r, from, days) => `${date(r, from, days)}T${String(int(r, 6, 22)).padStart(2, '0')}:${String(int(r, 0, 59)).padStart(2, '0')}:00Z`;

const col = (name, type, extra = {}) => ({ name, type, nullable: false, primaryKey: false, references: null, ...extra });
const pk = (name = 'id') => col(name, 'integer', { primaryKey: true });
const fk = (name, table, column = 'id') => col(name, 'integer', { references: { table, column } });

export const CATALOGS = {
  commerce: {
    label: 'E-commerce',
    tables: [
      {
        name: 'customers',
        description: 'People who have created an account in the store.',
        columns: [pk(), col('first_name', 'varchar(80)'), col('last_name', 'varchar(80)'), col('email', 'varchar(255)'), col('country', 'char(2)'), col('status', 'varchar(20)'), col('created_at', 'timestamptz')],
        count: 60,
        row: (r, i) => {
          const f = pick(r, FIRST);
          const l = pick(r, LAST);
          return { id: i + 1, first_name: f, last_name: l, email: `${f}.${l}${i}@example.com`.toLowerCase(), country: pick(r, COUNTRIES), status: pick(r, ['active', 'active', 'active', 'inactive', 'suspended']), created_at: timestamp(r, '2024-03-01', 600) };
        },
      },
      {
        name: 'orders',
        description: 'Orders placed by customers.',
        columns: [pk(), fk('customer_id', 'customers'), col('total_amount', 'numeric(10,2)'), col('currency', 'char(3)'), col('status', 'varchar(20)'), col('payment_method', 'varchar(30)'), col('created_at', 'timestamptz')],
        count: 180,
        row: (r, i) => ({ id: 1000 + i, customer_id: int(r, 1, 60), total_amount: money(r, 8, 640), currency: 'USD', status: pick(r, ['pending', 'paid', 'paid', 'shipped', 'delivered', 'delivered', 'cancelled']), payment_method: pick(r, ['card', 'mobile_money', 'bank_transfer']), created_at: timestamp(r, '2025-01-01', 680) }),
      },
      {
        name: 'products',
        description: 'Items available in the catalog.',
        columns: [pk(), col('sku', 'varchar(32)'), col('name', 'varchar(160)'), col('category', 'varchar(60)'), col('price', 'numeric(10,2)'), col('stock', 'integer'), col('is_active', 'boolean')],
        count: 40,
        row: (r, i) => {
          const category = pick(r, ['Coffee', 'Tea', 'Kitchen', 'Books', 'Stationery']);
          const adj = pick(r, ['Classic', 'Organic', 'Compact', 'Premium', 'Everyday', 'Travel']);
          const noun = { Coffee: 'Coffee Beans', Tea: 'Green Tea', Kitchen: 'Kettle', Books: 'Notebook Set', Stationery: 'Pen Pack' }[category];
          return { id: i + 1, sku: `SKU-${String(4100 + i)}`, name: `${adj} ${noun}`, category, price: money(r, 3, 120), stock: int(r, 0, 400), is_active: r() > 0.15 };
        },
      },
      {
        name: 'order_items',
        description: 'Line items belonging to an order.',
        columns: [pk(), fk('order_id', 'orders'), fk('product_id', 'products'), col('quantity', 'integer'), col('unit_price', 'numeric(10,2)')],
        count: 320,
        row: (r, i) => ({ id: i + 1, order_id: 1000 + int(r, 0, 179), product_id: int(r, 1, 40), quantity: int(r, 1, 6), unit_price: money(r, 3, 120) }),
      },
    ],
  },
  hr: {
    label: 'Human resources',
    tables: [
      {
        name: 'departments',
        description: 'Organizational units.',
        columns: [pk(), col('name', 'varchar(80)'), col('location', 'varchar(80)'), col('budget', 'numeric(12,2)')],
        count: 6,
        row: (r, i) => ({ id: i + 1, name: ['Engineering', 'Finance', 'Operations', 'Sales', 'Support', 'People'][i], location: pick(r, CITIES), budget: money(r, 80000, 900000) }),
      },
      {
        name: 'employees',
        description: 'Current and former staff.',
        columns: [pk(), col('full_name', 'varchar(160)'), col('email', 'varchar(255)'), fk('department_id', 'departments'), col('job_title', 'varchar(80)'), col('salary', 'numeric(10,2)'), col('hired_on', 'date'), col('status', 'varchar(20)')],
        count: 90,
        row: (r, i) => {
          const f = pick(r, FIRST);
          const l = pick(r, LAST);
          return { id: i + 1, full_name: `${f} ${l}`, email: `${f[0]}${l}${i}@corp.example`.toLowerCase(), department_id: int(r, 1, 6), job_title: pick(r, ['Analyst', 'Engineer', 'Manager', 'Specialist', 'Coordinator', 'Lead']), salary: money(r, 18000, 140000), hired_on: date(r, '2016-01-01', 3500), status: pick(r, ['active', 'active', 'active', 'on_leave', 'terminated']) };
        },
      },
      {
        name: 'leave_requests',
        description: 'Time-off requests submitted by employees.',
        columns: [pk(), fk('employee_id', 'employees'), col('type', 'varchar(20)'), col('start_date', 'date'), col('days', 'integer'), col('status', 'varchar(20)')],
        count: 140,
        row: (r, i) => ({ id: i + 1, employee_id: int(r, 1, 90), type: pick(r, ['annual', 'sick', 'parental', 'unpaid']), start_date: date(r, '2025-06-01', 500), days: int(r, 1, 15), status: pick(r, ['pending', 'approved', 'approved', 'rejected']) }),
      },
    ],
  },
  logistics: {
    label: 'Logistics',
    tables: [
      {
        name: 'carriers',
        description: 'Shipping companies used for deliveries.',
        columns: [pk(), col('name', 'varchar(120)'), col('country', 'char(2)'), col('rating', 'numeric(2,1)')],
        count: 8,
        row: (r, i) => ({ id: i + 1, name: ['Swift Cargo', 'Lakeline Freight', 'Highland Express', 'BlueRoute', 'Equator Logistics', 'Northstar Post', 'Atlas Movers', 'Savanna Haul'][i], country: pick(r, COUNTRIES), rating: Math.round((3 + r() * 2) * 10) / 10 }),
      },
      {
        name: 'warehouses',
        description: 'Storage locations.',
        columns: [pk(), col('name', 'varchar(120)'), col('city', 'varchar(80)'), col('capacity_m3', 'integer')],
        count: 10,
        row: (r, i) => ({ id: i + 1, name: `WH-${String(i + 1).padStart(2, '0')}`, city: CITIES[i % CITIES.length], capacity_m3: int(r, 800, 12000) }),
      },
      {
        name: 'shipments',
        description: 'Parcels moving between warehouses and customers.',
        columns: [pk(), col('tracking_number', 'varchar(24)'), fk('carrier_id', 'carriers'), fk('warehouse_id', 'warehouses'), col('destination_city', 'varchar(80)'), col('weight_kg', 'numeric(8,2)'), col('status', 'varchar(20)'), col('shipped_at', 'timestamptz')],
        count: 220,
        row: (r, i) => ({ id: i + 1, tracking_number: `TRK${String(880000 + i * 7)}`, carrier_id: int(r, 1, 8), warehouse_id: int(r, 1, 10), destination_city: pick(r, CITIES), weight_kg: money(r, 0.2, 60), status: pick(r, ['label_created', 'in_transit', 'in_transit', 'delivered', 'delivered', 'returned']), shipped_at: timestamp(r, '2025-04-01', 560) }),
      },
    ],
  },
};

/** Pick a sample catalog for a database name, so the same name always introspects the same way. */
export function catalogFor(databaseName = '') {
  const n = databaseName.toLowerCase();
  if (/(hr|people|staff|employee|payroll)/.test(n)) return 'hr';
  if (/(logistic|ship|fleet|warehouse|delivery)/.test(n)) return 'logistics';
  return 'commerce';
}

const rowCache = new Map();

export function getRows(catalog, tableName) {
  const key = `${catalog}:${tableName}`;
  if (rowCache.has(key)) return rowCache.get(key);
  const table = CATALOGS[catalog]?.tables.find((t) => t.name === tableName);
  if (!table) return [];
  const seed = [...key].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7);
  const r = rng(seed);
  const rows = Array.from({ length: table.count }, (_, i) => table.row(r, i));
  rowCache.set(key, rows);
  return rows;
}

/** Schema as returned by introspection (no generators). */
export function introspect(catalog) {
  return CATALOGS[catalog].tables.map((t) => ({
    name: t.name,
    schema: 'public',
    businessName: '',
    description: t.description,
    rowCount: t.count,
    columns: t.columns.map((c) => ({ ...c, businessName: '', description: '' })),
  }));
}
