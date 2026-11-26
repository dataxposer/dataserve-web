import { getRows } from './catalogs';

export const OPERATORS = [
  { value: 'eq', label: 'equals', sql: '=' },
  { value: 'neq', label: 'does not equal', sql: '<>' },
  { value: 'gt', label: 'greater than', sql: '>' },
  { value: 'gte', label: 'greater than or equal', sql: '>=' },
  { value: 'lt', label: 'less than', sql: '<' },
  { value: 'lte', label: 'less than or equal', sql: '<=' },
  { value: 'contains', label: 'contains', sql: 'ILIKE' },
  { value: 'in', label: 'is one of (comma separated)', sql: 'IN' },
];

export const operatorLabel = (op) => OPERATORS.find((o) => o.value === op)?.label ?? op;

export const pathParams = (path = '') => [...path.matchAll(/\{([a-zA-Z_][a-zA-Z0-9_]*)\}/g)].map((m) => m[1]);

export const isNumericType = (type = '') => /^(int|integer|bigint|smallint|serial|numeric|decimal|float|double|real)/i.test(type);
export const isBooleanType = (type = '') => /^bool/i.test(type);

export function findColumn(dataSource, table, column) {
  return dataSource?.tables.find((t) => t.name === table)?.columns.find((c) => c.name === column);
}

/** Parameters the caller can or must send, derived from filters, pagination and the path. */
export function endpointParameters(ep, dataSource) {
  const inPath = new Set(pathParams(ep.path));
  const params = ep.filters
    .filter((f) => f.source === 'param' && f.param)
    .map((f) => ({
      name: f.param,
      in: inPath.has(f.param) ? 'path' : 'query',
      required: inPath.has(f.param) || !!f.required,
      type: isNumericType(findColumn(dataSource, f.table, f.column)?.type) ? 'number' : 'string',
      description: `Filters where ${f.table}.${f.column} ${operatorLabel(f.operator)} this value.`,
    }));
  if (ep.pagination) {
    params.push({ name: 'page', in: 'query', required: false, type: 'number', description: 'Page number, starting at 1.' });
    params.push({ name: 'page_size', in: 'query', required: false, type: 'number', description: `Rows per page, up to ${ep.limit}.` });
  }
  return params;
}

const sqlValue = (v) => (typeof v === 'number' ? String(v) : `'${String(v).replace(/'/g, "''")}'`);

export function buildSql(ep) {
  if (!ep.table) return '-- Choose a table to see the generated query';
  const select = ep.fields.length
    ? ep.fields.map((f) => `  ${f.table}.${f.column}${f.alias && f.alias !== f.column ? ` AS ${f.alias}` : ''}`).join(',\n')
    : '  -- no fields selected';
  const lines = [`SELECT\n${select}`, `FROM ${ep.table}`];
  if (ep.join?.table) {
    lines.push(`${ep.join.type === 'inner' ? 'INNER' : 'LEFT'} JOIN ${ep.join.table} ON ${ep.join.table}.${ep.join.foreignColumn} = ${ep.table}.${ep.join.localColumn}`);
  }
  const where = ep.filters
    .filter((f) => f.column)
    .map((f) => {
      const op = OPERATORS.find((o) => o.value === f.operator);
      const rhs = f.source === 'param' ? `:${f.param || '?'}` : f.operator === 'in' ? `(${String(f.value).split(',').map((s) => sqlValue(s.trim())).join(', ')})` : sqlValue(f.value);
      const lhs = `${f.table}.${f.column}`;
      if (f.operator === 'contains') return `${lhs} ILIKE '%' || ${rhs} || '%'`;
      if (f.operator === 'in' && f.source === 'param') return `${lhs} = ANY(string_to_array(${rhs}, ','))`;
      return `${lhs} ${op?.sql ?? '='} ${rhs}`;
    });
  if (where.length) lines.push(`WHERE ${where.join('\n  AND ')}`);
  if (ep.sort?.column) lines.push(`ORDER BY ${ep.sort.table}.${ep.sort.column} ${ep.sort.direction === 'desc' ? 'DESC' : 'ASC'}`);
  lines.push(ep.pagination ? `LIMIT :page_size OFFSET (:page - 1) * :page_size;` : `LIMIT ${ep.limit};`);
  return lines.join('\n');
}

function compare(op, actual, expected, numeric) {
  if (actual === null || actual === undefined) return false;
  if (op === 'contains') return String(actual).toLowerCase().includes(String(expected).toLowerCase());
  if (op === 'in') {
    const list = String(expected).split(',').map((s) => s.trim());
    return list.some((v) => (numeric ? Number(v) === Number(actual) : String(actual) === v));
  }
  let a = actual;
  let b = expected;
  if (numeric) {
    a = Number(actual);
    b = Number(expected);
  } else if (typeof actual === 'boolean') {
    b = String(expected).toLowerCase() === 'true';
  } else {
    a = String(actual);
    b = String(expected);
  }
  switch (op) {
    case 'eq': return a === b;
    case 'neq': return a !== b;
    case 'gt': return a > b;
    case 'gte': return a >= b;
    case 'lt': return a < b;
    case 'lte': return a <= b;
    default: return false;
  }
}

export class QueryError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/**
 * Run an endpoint definition against the sample rows of its data source.
 * `params` holds query + path parameters. Set `lenient` to skip required checks (builder preview).
 */
export function runQuery(ep, dataSource, params = {}, { lenient = false } = {}) {
  if (!ep.table) throw new QueryError(400, 'No table selected.');
  const catalog = dataSource.catalog;
  const base = getRows(catalog, ep.table);
  let rows = base.map((r) => ({ [ep.table]: r }));

  if (ep.join?.table && ep.join.localColumn && ep.join.foreignColumn) {
    const right = getRows(catalog, ep.join.table);
    const index = new Map();
    for (const r of right) {
      const k = String(r[ep.join.foreignColumn]);
      if (!index.has(k)) index.set(k, []);
      index.get(k).push(r);
    }
    const joined = [];
    for (const row of rows) {
      const matches = index.get(String(row[ep.table][ep.join.localColumn])) ?? [];
      if (matches.length) matches.forEach((m) => joined.push({ ...row, [ep.join.table]: m }));
      else if (ep.join.type !== 'inner') joined.push({ ...row, [ep.join.table]: null });
    }
    rows = joined;
  }

  for (const f of ep.filters) {
    if (!f.column) continue;
    let value = f.source === 'param' ? params[f.param] : f.value;
    const isPath = pathParams(ep.path).includes(f.param);
    if (value === undefined || value === '') {
      if (f.source === 'param' && (f.required || isPath) && !lenient) {
        throw new QueryError(400, `Missing required parameter "${f.param}".`);
      }
      continue;
    }
    const numeric = isNumericType(findColumn(dataSource, f.table, f.column)?.type);
    if (numeric && f.operator !== 'in' && f.operator !== 'contains' && Number.isNaN(Number(value))) {
      throw new QueryError(400, `Parameter "${f.param || f.column}" must be a number.`);
    }
    rows = rows.filter((r) => compare(f.operator, r[f.table]?.[f.column], value, numeric));
  }

  if (ep.sort?.column) {
    const dir = ep.sort.direction === 'desc' ? -1 : 1;
    rows = [...rows].sort((x, y) => {
      const a = x[ep.sort.table]?.[ep.sort.column];
      const b = y[ep.sort.table]?.[ep.sort.column];
      if (a === b) return 0;
      if (a === null || a === undefined) return 1;
      if (b === null || b === undefined) return -1;
      return a > b ? dir : -dir;
    });
  }

  const total = rows.length;
  let page = 1;
  let pageSize = ep.limit;
  if (ep.pagination) {
    page = Math.max(1, parseInt(params.page, 10) || 1);
    pageSize = Math.min(ep.limit, Math.max(1, parseInt(params.page_size, 10) || Math.min(ep.limit, 20)));
  }
  const slice = rows.slice((page - 1) * pageSize, page * pageSize);
  const data = slice.map((r) => {
    const out = {};
    for (const f of ep.fields) out[f.alias || f.column] = r[f.table]?.[f.column] ?? null;
    return out;
  });

  return ep.pagination
    ? { data, meta: { page, page_size: pageSize, total, total_pages: Math.max(1, Math.ceil(total / pageSize)) } }
    : { data, meta: { count: data.length } };
}
