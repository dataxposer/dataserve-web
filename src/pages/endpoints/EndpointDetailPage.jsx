import { useMemo, useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import {
  Alert, Box, Button, Chip, FormControlLabel, Grid, Link, Paper, Stack, Switch, Tab, Table, TableBody, TableCell, TableHead, TableRow, Tabs, TextField,
  ToggleButton, ToggleButtonGroup, Typography, Tooltip,
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import { useDataSource, useDeleteEndpoint, useEndpoint, useInvokeEndpoint, useSetEndpointStatus } from '../../api/hooks';
import { useSession } from '../../app/contexts';
import { CodeBlock, CopyField, DetailList, ErrorState, Loading, MethodBadge, Mono, PageHeader, Section, StatusDot } from '../../components/common';
import { ConfirmDialog } from '../../components/feedback';
import { useToast } from '../../app/contexts';
import { HelpTip, Term } from '../../components/Term';
import { endpointParameters, findColumn, operatorLabel } from '../../mock/engine';
import { endpointUrl, formatDate, formatDateTime, formatNumber, timeAgo } from '../../lib/format';
import { AccessLabel } from './EndpointsPage';

function buildUrl(base, path, params, values) {
  let p = path;
  const query = [];
  for (const prm of params) {
    const v = values[prm.name];
    if (prm.in === 'path') p = p.replace(`{${prm.name}}`, v ? encodeURIComponent(v) : `{${prm.name}}`);
    else if (v !== undefined && v !== '') query.push(`${prm.name}=${encodeURIComponent(v)}`);
  }
  return `${base(p)}${query.length ? `?${query.join('&')}` : ''}`;
}

function CodeSamples({ url, access }) {
  const [lang, setLang] = useState('curl');
  const header = access === 'key';
  const samples = {
    curl: `curl ${header ? `-H "X-API-Key: $DATASERVE_KEY" \\\n  ` : ''}"${url}"`,
    javascript: `const res = await fetch("${url}"${header ? `, {\n  headers: { "X-API-Key": process.env.DATASERVE_KEY },\n}` : ''});\nif (!res.ok) throw new Error(\`Request failed: \${res.status}\`);\nconst { data } = await res.json();`,
    python: `import os, requests\n\nres = requests.get(\n    "${url}",${header ? `\n    headers={"X-API-Key": os.environ["DATASERVE_KEY"]},` : ''}\n    timeout=10,\n)\nres.raise_for_status()\ndata = res.json()["data"]`,
  };
  return (
    <Section title="Code samples" padding={0} actions={
      <ToggleButtonGroup size="small" exclusive value={lang} onChange={(_, v) => v && setLang(v)}>
        {['curl', 'javascript', 'python'].map((l) => <ToggleButton key={l} value={l} sx={{ textTransform: 'none', py: 0.25, px: 1.25, fontSize: '0.8125rem' }}>{l === 'javascript' ? 'JavaScript' : l === 'python' ? 'Python' : 'cURL'}</ToggleButton>)}
      </ToggleButtonGroup>
    }>
      <Box sx={{ p: 2, pt: 0.5 }}>
        <CodeBlock code={samples[lang]} />
        {header && <Typography variant="caption" component="p" sx={{ mt: 1 }}>Create a key on the <Link component={RouterLink} to="/app/keys">API keys</Link> page and store it as an environment variable.</Typography>}
      </Box>
    </Section>
  );
}

function OverviewTab({ ep, source, params, url }) {
  return (
    <Grid container spacing={2}>
      <Grid size={{ xs: 12, lg: 7 }}>
        <Stack spacing={2}>
          <Section title="Parameters" description={params.length ? null : 'This endpoint takes no parameters.'} padding={0}>
            {params.length > 0 && (
              <Box sx={{ overflowX: 'auto' }}>
                <Table size="small">
                  <TableHead><TableRow><TableCell>Name</TableCell><TableCell>In</TableCell><TableCell>Type</TableCell><TableCell>Description</TableCell></TableRow></TableHead>
                  <TableBody>
                    {params.map((p) => (
                      <TableRow key={p.name}>
                        <TableCell sx={{ whiteSpace: 'nowrap' }}><Mono>{p.name}</Mono>{p.required && <Typography component="span" variant="caption" sx={{ ml: 1, color: 'error.main' }}>required</Typography>}</TableCell>
                        <TableCell>{p.in === 'path' ? <Term k="pathParameter">path</Term> : <Term k="queryParameter">query</Term>}</TableCell>
                        <TableCell><Mono sx={{ color: 'text.secondary' }}>{p.type}</Mono></TableCell>
                        <TableCell sx={{ color: 'text.secondary' }}>{p.description}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
            )}
          </Section>
          <Section title="Response fields" padding={0}>
            <Box sx={{ overflowX: 'auto' }}>
              <Table size="small">
                <TableHead><TableRow><TableCell>Field</TableCell><TableCell>Type</TableCell><TableCell>Source column</TableCell></TableRow></TableHead>
                <TableBody>
                  {ep.fields.map((f) => {
                    const col = findColumn(source, f.table, f.column);
                    return (
                      <TableRow key={`${f.table}.${f.column}`}>
                        <TableCell><Mono>{f.alias || f.column}</Mono></TableCell>
                        <TableCell><Mono sx={{ color: 'text.secondary' }}>{col?.type ?? '—'}</Mono></TableCell>
                        <TableCell><Mono sx={{ color: 'text.secondary' }}>{f.table}.{f.column}</Mono>{col?.businessName && <Typography variant="caption" sx={{ ml: 1 }}>{col.businessName}</Typography>}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Box>
          </Section>
          {ep.filters.some((f) => f.source === 'fixed') && (
            <Section title="Always applied" description="Fixed filters callers cannot change.">
              <Stack spacing={0.5}>
                {ep.filters.filter((f) => f.source === 'fixed').map((f) => (
                  <Typography key={f.id} variant="body2"><Mono>{f.table}.{f.column}</Mono> {operatorLabel(f.operator)} <Mono>{f.value}</Mono></Typography>
                ))}
              </Stack>
            </Section>
          )}
          <Section title="Generated SQL" description="Parameters are bound safely; values are never pasted into the query.">
            <CodeBlock code={ep.sql} language="sql" />
          </Section>
        </Stack>
      </Grid>
      <Grid size={{ xs: 12, lg: 5 }}>
        <Stack spacing={2}>
          <Section title="Details">
            <DetailList
              items={[
                ['Data source', <Link component={RouterLink} to={`/app/sources/${ep.dataSourceId}`}>{ep.dataSourceName}</Link>],
                ['Table', <Mono>{ep.table}{ep.join ? ` ${ep.join.type} join ${ep.join.table}` : ''}</Mono>],
                [<>Access <HelpTip k="apiKey" size={13} /></>, <AccessLabel access={ep.access} />],
                [<>Pagination <HelpTip k="pagination" size={13} /></>, ep.pagination ? `On, up to ${ep.limit} per page` : `Off, max ${ep.limit} rows`],
                ['Sorted by', ep.sort ? <Mono>{ep.sort.table}.{ep.sort.column} {ep.sort.direction}</Mono> : 'Database order'],
                ['Requests', formatNumber(ep.calls)],
                ['Last request', timeAgo(ep.lastCalledAt)],
                ['Created', `${formatDate(ep.createdAt)} by ${ep.createdByName}`],
              ]}
            />
          </Section>
          <CodeSamples url={url} access={ep.access} />
        </Stack>
      </Grid>
    </Grid>
  );
}

function statusColor(s) {
  if (s < 300) return 'success';
  if (s < 500) return 'warning';
  return 'error';
}

function TryItTab({ ep, params, base }) {
  const [values, setValues] = useState(() => Object.fromEntries(params.map((p) => [p.name, ''])));
  const [authMode, setAuthMode] = useState('session');
  const [key, setKey] = useState('');
  const invoke = useInvokeEndpoint();
  const url = buildUrl(base, ep.path, params, values);

  const send = (e) => {
    e.preventDefault();
    invoke.mutate({ id: ep.id, params: values, auth: authMode === 'key' ? { mode: 'key', key } : { mode: 'session' } });
  };

  const res = invoke.data;

  return (
    <Grid container spacing={2}>
      <Grid size={{ xs: 12, md: 5 }}>
        <Paper variant="outlined" sx={{ p: 2.5 }} component="form" onSubmit={send}>
          <Typography variant="h6" component="h2" sx={{ mb: 2 }}>Request</Typography>
          <Stack spacing={2}>
            {params.length === 0 && <Typography variant="body2" color="text.secondary">No parameters.</Typography>}
            {params.map((p) => (
              <TextField
                key={p.name}
                label={p.name}
                required={p.required}
                type={p.type === 'number' ? 'number' : 'text'}
                value={values[p.name]}
                onChange={(e) => setValues({ ...values, [p.name]: e.target.value })}
                helperText={`${p.in === 'path' ? 'Path' : 'Query'} parameter. ${p.description}`}
              />
            ))}
            <Box>
              <Typography variant="subtitle2" sx={{ mb: 0.75 }}>Authenticate as</Typography>
              <ToggleButtonGroup size="small" exclusive fullWidth value={authMode} onChange={(_, v) => v && setAuthMode(v)}>
                <ToggleButton value="session" sx={{ textTransform: 'none' }}>Me (console)</ToggleButton>
                <ToggleButton value="key" sx={{ textTransform: 'none' }}>API key</ToggleButton>
              </ToggleButtonGroup>
              <Typography variant="caption" component="p" sx={{ mt: 0.75 }}>
                {authMode === 'session'
                  ? 'Console requests use your session, so no key is needed.'
                  : ep.access === 'public'
                    ? 'This endpoint is public, so the key is not checked.'
                    : 'Sends the X-API-Key header exactly like an external app.'}
              </Typography>
              {authMode === 'key' && (
                <TextField sx={{ mt: 1.5 }} label="X-API-Key" placeholder="ds_live_…" value={key} onChange={(e) => setKey(e.target.value)} slotProps={{ input: { sx: { fontFamily: (t) => t.palette.custom.mono, fontSize: '0.8125rem' } } }} />
              )}
            </Box>
            <Button type="submit" variant="contained" startIcon={<SendIcon sx={{ fontSize: 16 }} />} disabled={invoke.isPending}>
              {invoke.isPending ? 'Sending…' : 'Send request'}
            </Button>
          </Stack>
        </Paper>
      </Grid>
      <Grid size={{ xs: 12, md: 7 }}>
        <Paper variant="outlined" sx={{ p: 2.5 }}>
          <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
            <Typography variant="h6" component="h2">Response</Typography>
            {res && (
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                <Tooltip title={<><b>Status code.</b> 200 means success. 400: bad parameters. 401: missing or invalid API key. 404: nothing found. 503: endpoint disabled.</>}>
                  <Chip size="small" color={statusColor(res.status)} variant="outlined" label={res.status} sx={{ fontFamily: (t) => t.palette.custom.mono }} />
                </Tooltip>
                <Typography variant="caption">{res.durationMs} ms</Typography>
              </Stack>
            )}
          </Stack>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1.5, minWidth: 0 }}>
            <MethodBadge />
            <Mono sx={{ color: 'text.secondary', wordBreak: 'break-all' }}>{url}</Mono>
          </Stack>
          {invoke.error && <Alert severity="error">{invoke.error.message}</Alert>}
          {!res && !invoke.error && <Typography variant="body2" color="text.secondary">Fill in the parameters and send a request to see the response.</Typography>}
          {res && <CodeBlock code={JSON.stringify(res.body, null, 2)} maxHeight={520} language="json" />}
        </Paper>
      </Grid>
    </Grid>
  );
}

function RequestsTab({ ep }) {
  if (!ep.requests.length) {
    return <Typography variant="body2" color="text.secondary">No requests recorded yet. Send one from the Try it tab.</Typography>;
  }
  return (
    <Paper variant="outlined" sx={{ overflowX: 'auto' }}>
      <Table size="small">
        <TableHead><TableRow><TableCell>Time</TableCell><TableCell>Status <HelpTip k="statusCode" size={13} /></TableCell><TableCell>Duration</TableCell><TableCell>Parameters</TableCell><TableCell>Caller</TableCell></TableRow></TableHead>
        <TableBody>
          {ep.requests.map((r) => (
            <TableRow key={r.id}>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>{formatDateTime(r.at)}</TableCell>
              <TableCell><Mono sx={{ color: `${statusColor(r.status)}.main`, fontWeight: 600 }}>{r.status}</Mono></TableCell>
              <TableCell>{r.durationMs} ms</TableCell>
              <TableCell><Mono sx={{ color: 'text.secondary' }}>{Object.entries(r.params).filter(([, v]) => v !== '').map(([k, v]) => `${k}=${v}`).join('&') || '—'}</Mono></TableCell>
              <TableCell sx={{ color: 'text.secondary' }}>{r.caller}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Typography variant="caption" component="p" sx={{ p: 1.5 }}>Last 25 requests.</Typography>
    </Paper>
  );
}

export default function EndpointDetailPage() {
  const { id } = useParams();
  const { org, can } = useSession();
  const endpoint = useEndpoint(id);
  const source = useDataSource(endpoint.data?.dataSourceId);
  const setStatus = useSetEndpointStatus();
  const remove = useDeleteEndpoint();
  const [tab, setTab] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();
  const ep = endpoint.data;
  const params = useMemo(() => (ep && source.data ? endpointParameters(ep, source.data) : []), [ep, source.data]);

  if (endpoint.isPending || (ep && source.isPending)) return <Loading />;
  if (endpoint.error) return <><PageHeader title="Endpoint" back={{ to: '/app/endpoints', label: 'Endpoints' }} /><ErrorState error={endpoint.error} /></>;

  const base = (path) => endpointUrl(org.slug, path);
  const canManage = can('endpoints.manage');

  return (
    <>
      <PageHeader
        back={{ to: '/app/endpoints', label: 'Endpoints' }}
        title={ep.name}
        description={ep.description}
        actions={canManage && (
          <>
            <FormControlLabel
              sx={{ mr: 1 }}
              control={<Switch checked={ep.status === 'active'} disabled={setStatus.isPending} onChange={(e) => setStatus.mutate({ id: ep.id, status: e.target.checked ? 'active' : 'disabled' }, { onSuccess: () => toast(e.target.checked ? 'Endpoint enabled' : 'Endpoint disabled. Requests now return 503.', 'info') })} />}
              label={<Typography variant="body2">{ep.status === 'active' ? 'Active' : 'Disabled'}</Typography>}
            />
            <Button variant="outlined" component={RouterLink} to={`/app/endpoints/${ep.id}/edit`}>Edit</Button>
            <Button variant="outlined" color="error" onClick={() => setDeleting(true)}>Delete</Button>
          </>
        )}
      >
        <Stack direction="row" spacing={1.5} sx={{ mt: 1.25, alignItems: 'center', flexWrap: 'wrap', rowGap: 1 }}>
          <MethodBadge />
          <Mono sx={{ fontWeight: 500 }}>{ep.path}</Mono>
          <AccessLabel access={ep.access} />
          {!canManage && (ep.status === 'active' ? <StatusDot label="Active" /> : <StatusDot color="warning" label="Disabled" />)}
        </Stack>
      </PageHeader>

      <CopyField value={base(ep.path)} sx={{ mb: 2, maxWidth: 720 }} />
      {ep.status !== 'active' && <Alert severity="warning" sx={{ mb: 2 }}>This endpoint is disabled. Callers receive status 503 until it is enabled again.</Alert>}

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2.5 }}>
        <Tab label="Overview" />
        <Tab label="Try it" />
        <Tab label={`Requests (${ep.requests.length})`} />
      </Tabs>
      {tab === 0 && <OverviewTab ep={ep} source={source.data} params={params} url={buildUrl(base, ep.path, params, {})} />}
      {tab === 1 && <TryItTab ep={ep} params={params} base={base} />}
      {tab === 2 && <RequestsTab ep={ep} />}

      <ConfirmDialog
        open={deleting}
        title={`Delete ${ep.name}?`}
        confirmLabel="Delete endpoint"
        loading={remove.isPending}
        error={remove.error}
        onClose={() => setDeleting(false)}
        onConfirm={() => remove.mutate(ep.id, { onSuccess: () => { toast('Endpoint deleted'); navigate('/app/endpoints'); } })}
      >
        Apps calling <Mono>{ep.path}</Mono> will receive 404 errors. If you only need to pause it, disable it instead.
      </ConfirmDialog>
    </>
  );
}
