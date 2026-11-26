# DataServe web

Turn database tables into secure, documented REST endpoints.

```bash
npm install
npm run dev
```

## Demo accounts

All use the password `demo1234`. Each has a different role in **Acme Retail**:

| Email | Role |
| --- | --- |
| owner@demo.dataserve.dev | Owner (also a Viewer in Northwind Logistics) |
| admin@demo.dataserve.dev | Admin |
| developer@demo.dataserve.dev | Developer (has a pending invite to Northwind) |
| viewer@demo.dataserve.dev | Viewer |

## Backend

There is no server yet. `src/mock/` is an in-browser backend that persists to
`localStorage` and behaves like an HTTP API (async calls, session token, status
codes, permission checks). The UI only talks to it through TanStack Query hooks in
`src/api/hooks.js`, so swapping in a real API means reimplementing the functions in
`src/mock/server.js` with HTTP calls.

- Connecting a data source "introspects" one of the sample schemas in
  `src/mock/catalogs.js` (database names containing `hr`/`staff` get HR, `logistic`/`ship`
  get logistics, anything else e-commerce). `localhost` and short passwords fail the
  connection test on purpose.
- `src/mock/engine.js` generates the SQL shown in the UI and runs endpoint definitions
  (fields, filters, joins, sorting, pagination) against generated sample rows.
- Roles and permissions live in `src/lib/permissions.js` and are enforced by both the
  mock server and the UI.

Use **Settings → Preferences → Reset demo data** (or the link on the sign-in page) to
restore the sample data.
