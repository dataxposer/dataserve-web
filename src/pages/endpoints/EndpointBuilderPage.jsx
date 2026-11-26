import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams, Link as RouterLink } from 'react-router-dom';
import {
  Alert, Box, Button, Checkbox, FormControlLabel, Grid, IconButton, InputAdornment, ListSubheader, MenuItem, Paper, Radio, RadioGroup,
  Stack, Switch, Tab, Table, TableBody, TableCell, TableHead, TableRow, Tabs, TextField, Tooltip, Typography, ToggleButton, ToggleButtonGroup, Divider,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import LinkIcon from '@mui/icons-material/Link';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import PublicIcon from '@mui/icons-material/Public';
import { useCreateEndpoint, useDataSource, useDataSources, useEndpoint, useEndpointPreview, useUpdateEndpoint } from '../../api/hooks';
import { useSession } from '../../app/contexts';
import { CodeBlock, EmptyState, ErrorState, Loading, MethodBadge, Mono, PageHeader } from '../../components/common';
import { HelpTip, Term } from '../../components/Term';
import { useToast } from '../../app/contexts';
import { OPERATORS, buildSql, pathParams } from '../../mock/engine';
import { endpointUrl } from '../../lib/format';

const EMPTY = { name: '', description: '', path: '', dataSourceId: '', table: '', fields: [], join: null, filters: [], sort: null, limit: 50, pagination: true, access: 'key' };
const autoPath = (table) => (table ? `/${table.replace(/_/g, '-')}` : '');
const autoName = (table) => (table ? `List ${table.replace(/_/g, ' ')}` : '');
let filterSeq = 0;
const newFilterId = () => `f_new_${++filterSeq}`;

function useDebounced(value, ms = 350) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

function Step({ n, title, description, error, children, action }) {
  return (
    <Paper variant="outlined" sx={{ p: 2.5, borderColor: error ? 'error.main' : 'divider' }}>
      <Stack direction="row" spacing={1.5} sx={{ mb: 2, alignItems: 'flex-start' }}>
        <Box sx={{ width: 22, height: 22, borderRadius: '50%', border: 1, borderColor: 'custom.borderStrong', display: 'grid', placeItems: 'center', fontSize: 12, fontWeight: 600, color: 'text.secondary', flexShrink: 0, mt: '1px' }}>{n}</Box>
        <Box sx={{ flex: 1 }}>
          <Typography variant="h6" component="h2">{title}</Typography>
          {description && <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>{description}</Typography>}
        </Box>
        {action}
      </Stack>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {children}
    </Paper>
  );
}

/** Join suggestions based on foreign keys in both directions. */
function joinSuggestions(source, tableName) {
  if (!source || !tableName) return [];
  const main = source.tables.find((t) => t.name === tableName);
  const out = [];
  main?.columns.filter((c) => c.references).forEach((c) => {
    out.push({ table: c.references.table, localColumn: c.name, foreignColumn: c.references.column, label: `${tableName}.${c.name} → ${c.references.table}.${c.references.column}` });
  });
  source.tables.forEach((t) => {
    t.columns.filter((c) => c.references?.table === tableName).forEach((c) => {
      out.push({ table: t.name, localColumn: c.references.column, foreignColumn: c.name, label: `${t.name}.${c.name} → ${tableName}.${c.references.column}` });
    });
  });
  return out;
}

function Builder({ initial, endpointId }) {
  const { org } = useSession();
  const navigate = useNavigate();
  const toast = useToast();
  const sources = useDataSources();
  const [d, setD] = useState(initial);
  const [previewTab, setPreviewTab] = useState(0);
  const source = useDataSource(d.dataSourceId).data;
  const create = useCreateEndpoint();
  const update = useUpdateEndpoint();
  const save = endpointId ? update : create;
  const errors = save.error?.fields ?? {};

  const debounced = useDebounced(d);
  const preview = useEndpointPreview(debounced);

  const set = (patch) => setD((prev) => ({ ...prev, ...patch }));
  const mainTable = source?.tables.find((t) => t.name === d.table);
  const joinTable = d.join?.table ? source?.tables.find((t) => t.name === d.join.table) : null;
  const suggestions = useMemo(() => joinSuggestions(source, d.table), [source, d.table]);

  const chooseTable = (name) => {
    const t = source?.tables.find((x) => x.name === name);
    set({
      table: name,
      fields: t ? t.columns.map((c) => ({ table: name, column: c.name, alias: c.name })) : [],
      join: null,
      filters: [],
      sort: null,
      path: !d.path || d.path === autoPath(d.table) ? autoPath(name) : d.path,
      name: !d.name || d.name === autoName(d.table) ? autoName(name) : d.name,
    });
  };

  const isSelected = (table, column) => d.fields.some((f) => f.table === table && f.column === column);
  const toggleField = (table, column) => {
    if (isSelected(table, column)) set({ fields: d.fields.filter((f) => !(f.table === table && f.column === column)) });
    else {
      const taken = new Set(d.fields.map((f) => f.alias));
      const alias = taken.has(column) ? `${table}_${column}` : column;
      set({ fields: [...d.fields, { table, column, alias }] });
    }
  };
  const setAlias = (table, column, alias) => set({ fields: d.fields.map((f) => (f.table === table && f.column === column ? { ...f, alias } : f)) });
  const toggleAll = (t) => {
    const all = t.columns.every((c) => isSelected(t.name, c.name));
    if (all) set({ fields: d.fields.filter((f) => f.table !== t.name) });
    else {
      const taken = new Set(d.fields.map((f) => f.alias));
      const added = t.columns.filter((c) => !isSelected(t.name, c.name)).map((c) => ({ table: t.name, column: c.name, alias: taken.has(c.name) ? `${t.name}_${c.name}` : c.name }));
      set({ fields: [...d.fields, ...added] });
    }
  };

  const setJoin = (join) => set({ join, fields: d.fields.filter((f) => f.table === d.table), filters: d.filters.filter((f) => f.table === d.table), sort: d.sort?.table === d.table ? d.sort : null });

  const updateFilter = (id, patch) => set({ filters: d.filters.map((f) => (f.id === id ? { ...f, ...patch } : f)) });
  const addFilter = (preset = {}) => set({ filters: [...d.filters, { id: newFilterId(), table: d.table, column: '', operator: 'eq', source: 'param', param: '', value: '', required: false, ...preset }] });

  const missingPathParams = pathParams(d.path).filter((p) => !d.filters.some((f) => f.source === 'param' && f.param === p));

  const submit = () => {
    const payload = { ...d, filters: d.filters.map((f) => ({ ...f, param: f.source === 'param' ? f.param : '', value: f.source === 'fixed' ? f.value : '' })) };
    const onSuccess = (ep) => {
      toast(endpointId ? 'Endpoint saved' : 'Endpoint created');
      navigate(`/app/endpoints/${ep.id}`);
    };
    if (endpointId) update.mutate({ id: endpointId, ...payload }, { onSuccess });
    else create.mutate(payload, { onSuccess });
  };

  if (sources.data?.length === 0) {
    return (
      <EmptyState
        title="Connect a database first"
        description="Endpoints read from a data source. Ask an owner or admin to connect one, or connect it yourself if you have access."
        action={<Button variant="contained" component={RouterLink} to="/app/sources">Go to data sources</Button>}
      />
    );
  }

  const selectColumn = (value, onChange, label, { allowNone } = {}) => (
    <TextField select label={label} value={value} onChange={(e) => onChange(e.target.value)}>
      {allowNone && <MenuItem value=""><em>None</em></MenuItem>}
      {[mainTable, joinTable].filter(Boolean).flatMap((t) => [
        <ListSubheader key={`h-${t.name}`} sx={{ lineHeight: '30px', fontSize: '0.75rem' }}>{t.name}</ListSubheader>,
        ...t.columns.map((c) => <MenuItem key={`${t.name}.${c.name}`} value={`${t.name}.${c.name}`}><Mono>{c.name}</Mono><Typography variant="caption" sx={{ ml: 1 }}>{c.type}</Typography></MenuItem>),
      ])}
    </TextField>
  );

  return (
    <Grid container spacing={3}>
      <Grid size={{ xs: 12, lg: 7 }}>
        <Stack spacing={2}>
          {save.error && <Alert severity="error">{save.error.message}</Alert>}

          <Step n={1} title="Choose data" description={<>Pick the <Term k="dataSource">data source</Term> and the main table this endpoint reads from.</>} error={errors.dataSourceId || errors.table}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField select label="Data source" value={d.dataSourceId} onChange={(e) => set({ dataSourceId: e.target.value, table: '', fields: [], join: null, filters: [], sort: null })}>
                  {(sources.data ?? []).map((s) => <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>)}
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField select label="Table" value={source ? d.table : ''} onChange={(e) => chooseTable(e.target.value)} disabled={!source}>
                  {(source?.tables ?? []).map((t) => (
                    <MenuItem key={t.name} value={t.name}>
                      <Mono>{t.name}</Mono>
                      <Typography variant="caption" sx={{ ml: 1 }}>{t.rowCount} rows</Typography>
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
            </Grid>
            {mainTable?.description && <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>{mainTable.description}</Typography>}
          </Step>

          <Step n={2} title="Name and URL" error={errors.name || errors.path}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField label="Name" placeholder="List customers" value={d.name} onChange={(e) => set({ name: e.target.value })} error={!!errors.name} />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Path"
                  placeholder="/customers"
                  value={d.path}
                  onChange={(e) => set({ path: e.target.value })}
                  error={!!errors.path || missingPathParams.length > 0}
                  helperText={missingPathParams.length ? `Add a filter using the parameter "${missingPathParams[0]}" (step 4).` : <>Use <Mono>{'{name}'}</Mono> for a <Term k="pathParameter">path parameter</Term>.</>}
                  slotProps={{ input: { startAdornment: <InputAdornment position="start"><MethodBadge /></InputAdornment>, sx: { fontFamily: (t) => t.palette.custom.mono, fontSize: '0.875rem' } } }}
                />
              </Grid>
              <Grid size={12}>
                <TextField label="Description (optional)" placeholder="What does this endpoint return, and who uses it?" value={d.description} onChange={(e) => set({ description: e.target.value })} />
              </Grid>
            </Grid>
            <Typography variant="caption" component="p" sx={{ mt: 1.5 }}>
              Endpoints are read-only (GET). Full URL: <Mono>{endpointUrl(org.slug, d.path || '/…')}</Mono>
            </Typography>
          </Step>

          <Step
            n={3}
            title="Fields"
            description={<>Choose the columns to return. The <Term k="alias">response name</Term> is the key used in the JSON.</>}
            error={errors.fields}
          >
            {!mainTable ? (
              <Typography variant="body2" color="text.secondary">Choose a table first.</Typography>
            ) : (
              <Stack spacing={2}>
                {[mainTable, joinTable].filter(Boolean).map((t) => (
                  <Box key={t.name} sx={{ border: 1, borderColor: 'divider', borderRadius: 1, overflow: 'hidden' }}>
                    <Box sx={{ overflowX: 'auto' }}>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell padding="checkbox">
                              <Checkbox
                                checked={t.columns.every((c) => isSelected(t.name, c.name))}
                                indeterminate={t.columns.some((c) => isSelected(t.name, c.name)) && !t.columns.every((c) => isSelected(t.name, c.name))}
                                onChange={() => toggleAll(t)}
                                slotProps={{ input: { 'aria-label': `Select all columns of ${t.name}` } }}
                              />
                            </TableCell>
                            <TableCell>{t.name === d.table ? 'Column' : <>Column from <Mono>{t.name}</Mono> (joined)</>}</TableCell>
                            <TableCell>Type</TableCell>
                            <TableCell sx={{ minWidth: 180 }}>Response name</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {t.columns.map((c) => {
                            const f = d.fields.find((x) => x.table === t.name && x.column === c.name);
                            return (
                              <TableRow key={c.name} hover>
                                <TableCell padding="checkbox"><Checkbox checked={!!f} onChange={() => toggleField(t.name, c.name)} slotProps={{ input: { 'aria-label': `Include ${c.name}` } }} /></TableCell>
                                <TableCell sx={{ whiteSpace: 'nowrap' }}>
                                  <Mono>{c.name}</Mono>
                                  {c.businessName && <Typography variant="caption" sx={{ ml: 1 }}>{c.businessName}</Typography>}
                                </TableCell>
                                <TableCell><Mono sx={{ color: 'text.secondary' }}>{c.type}</Mono></TableCell>
                                <TableCell sx={{ py: 0.5 }}>
                                  <TextField
                                    variant="outlined"
                                    value={f?.alias ?? ''}
                                    disabled={!f}
                                    placeholder={c.name}
                                    onChange={(e) => setAlias(t.name, c.name, e.target.value)}
                                    slotProps={{ htmlInput: { 'aria-label': `Response name for ${c.name}`, style: { fontFamily: 'inherit', padding: '4px 8px', fontSize: '0.8125rem' } } }}
                                  />
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </Box>
                  </Box>
                ))}
                <Typography variant="caption">{d.fields.length} field{d.fields.length === 1 ? '' : 's'} selected</Typography>
              </Stack>
            )}
          </Step>

          <Step
            n={4}
            title="Filters"
            description={<>Let callers narrow results with <Term k="queryParameter">query parameters</Term>, or apply a <Term k="fixedValue">fixed value</Term> they cannot change.</>}
            error={errors.filters}
            action={mainTable && <Button size="small" startIcon={<AddIcon />} onClick={() => addFilter()}>Add filter</Button>}
          >
            {!mainTable && <Typography variant="body2" color="text.secondary">Choose a table first.</Typography>}
            {mainTable && d.filters.length === 0 && (
              <Typography variant="body2" color="text.secondary">
                No filters. The endpoint returns every row, up to the limit.
                {missingPathParams.length > 0 && (
                  <> <Button size="small" onClick={() => addFilter({ source: 'param', param: missingPathParams[0], required: true, column: mainTable.columns.find((c) => c.primaryKey)?.name ?? '' })}>Add filter for {`{${missingPathParams[0]}}`}</Button></>
                )}
              </Typography>
            )}
            <Stack spacing={1.5} divider={<Divider flexItem />}>
              {d.filters.map((f) => {
                const inPath = pathParams(d.path).includes(f.param);
                return (
                  <Box key={f.id}>
                    <Grid container spacing={1.5} sx={{ alignItems: 'center' }}>
                      <Grid size={{ xs: 12, sm: 5 }}>
                        {selectColumn(f.column ? `${f.table}.${f.column}` : '', (v) => {
                          const [table, column] = v.split('.');
                          updateFilter(f.id, { table, column, param: f.param || (f.source === 'param' ? column : '') });
                        }, 'Column')}
                      </Grid>
                      <Grid size={{ xs: 10, sm: 6 }}>
                        <TextField select label="Condition" value={f.operator} onChange={(e) => updateFilter(f.id, { operator: e.target.value })}>
                          {OPERATORS.map((o) => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
                        </TextField>
                      </Grid>
                      <Grid size={{ xs: 2, sm: 1 }} sx={{ textAlign: 'right' }}>
                        <Tooltip title="Remove filter"><IconButton size="small" onClick={() => set({ filters: d.filters.filter((x) => x.id !== f.id) })}><CloseIcon fontSize="small" /></IconButton></Tooltip>
                      </Grid>
                      <Grid size={{ xs: 12, sm: 5 }}>
                        <ToggleButtonGroup exclusive size="small" fullWidth value={f.source} onChange={(_, v) => v && updateFilter(f.id, { source: v, param: v === 'param' ? f.param || f.column : f.param })}>
                          <ToggleButton value="param" sx={{ textTransform: 'none', py: 0.6 }}>Caller provides</ToggleButton>
                          <ToggleButton value="fixed" sx={{ textTransform: 'none', py: 0.6 }}>Fixed value</ToggleButton>
                        </ToggleButtonGroup>
                      </Grid>
                      {f.source === 'param' ? (
                        <>
                          <Grid size={{ xs: 12, sm: 4 }}>
                            <TextField
                              label="Parameter name"
                              value={f.param}
                              onChange={(e) => updateFilter(f.id, { param: e.target.value.replace(/[^a-zA-Z0-9_]/g, '') })}
                              slotProps={{ input: { sx: { fontFamily: (t) => t.palette.custom.mono, fontSize: '0.8125rem' } } }}
                              helperText={inPath ? 'Path parameter' : `?${f.param || 'name'}=…`}
                            />
                          </Grid>
                          <Grid size={{ xs: 12, sm: 3 }}>
                            <FormControlLabel
                              control={<Checkbox checked={inPath || f.required} disabled={inPath} onChange={(e) => updateFilter(f.id, { required: e.target.checked })} />}
                              label={<Typography variant="body2">Required</Typography>}
                            />
                          </Grid>
                        </>
                      ) : (
                        <Grid size={{ xs: 12, sm: 7 }}>
                          <TextField label="Value" value={f.value} onChange={(e) => updateFilter(f.id, { value: e.target.value })} placeholder={f.operator === 'in' ? 'paid,shipped' : ''} />
                        </Grid>
                      )}
                    </Grid>
                  </Box>
                );
              })}
            </Stack>
          </Step>

          <Step
            n={5}
            title="Related data (optional)"
            description={<>Add columns from a related table with a <Term k="join">join</Term>. Suggestions come from <Term k="foreignKey">foreign keys</Term>.</>}
            error={errors.join}
          >
            {!mainTable && <Typography variant="body2" color="text.secondary">Choose a table first.</Typography>}
            {mainTable && !d.join && (
              <Stack spacing={1}>
                {suggestions.length === 0 && <Typography variant="body2" color="text.secondary">No related tables found for <Mono>{d.table}</Mono>.</Typography>}
                {suggestions.map((s) => (
                  <Paper key={s.label} variant="outlined" sx={{ px: 1.5, py: 1, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <LinkIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="body2">Include <b>{s.table}</b></Typography>
                      <Mono sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>{s.label}</Mono>
                    </Box>
                    <Button size="small" variant="outlined" onClick={() => setJoin({ type: 'left', table: s.table, localColumn: s.localColumn, foreignColumn: s.foreignColumn })}>Add</Button>
                  </Paper>
                ))}
                <Box>
                  <Button size="small" onClick={() => setJoin({ type: 'left', table: '', localColumn: '', foreignColumn: '' })}>Configure manually</Button>
                </Box>
              </Stack>
            )}
            {mainTable && d.join && (
              <Grid container spacing={1.5}>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <TextField select label="Join type" value={d.join.type} onChange={(e) => set({ join: { ...d.join, type: e.target.value } })}>
                    <MenuItem value="left">Left: keep all rows</MenuItem>
                    <MenuItem value="inner">Inner: only matches</MenuItem>
                  </TextField>
                </Grid>
                <Grid size={{ xs: 10, sm: 7 }}>
                  <TextField select label="Related table" value={d.join.table} onChange={(e) => setJoin({ ...d.join, table: e.target.value, foreignColumn: '' })}>
                    {source.tables.filter((t) => t.name !== d.table).map((t) => <MenuItem key={t.name} value={t.name}><Mono>{t.name}</Mono></MenuItem>)}
                  </TextField>
                </Grid>
                <Grid size={{ xs: 2, sm: 1 }} sx={{ textAlign: 'right', alignSelf: 'center' }}>
                  <Tooltip title="Remove join"><IconButton size="small" onClick={() => setJoin(null)}><CloseIcon fontSize="small" /></IconButton></Tooltip>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField select label={`${d.table} column`} value={d.join.localColumn} onChange={(e) => set({ join: { ...d.join, localColumn: e.target.value } })}>
                    {mainTable.columns.map((c) => <MenuItem key={c.name} value={c.name}><Mono>{c.name}</Mono></MenuItem>)}
                  </TextField>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField select label={`matches ${d.join.table || 'related'} column`} value={d.join.foreignColumn} disabled={!joinTable} onChange={(e) => set({ join: { ...d.join, foreignColumn: e.target.value } })}>
                    {(joinTable?.columns ?? []).map((c) => <MenuItem key={c.name} value={c.name}><Mono>{c.name}</Mono></MenuItem>)}
                  </TextField>
                </Grid>
                {joinTable && (
                  <Grid size={12}>
                    <Typography variant="caption">Pick columns from <Mono>{joinTable.name}</Mono> in step 3.</Typography>
                  </Grid>
                )}
              </Grid>
            )}
          </Step>

          <Step n={6} title="Sorting and limits" error={errors.limit}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                {selectColumn(d.sort ? `${d.sort.table}.${d.sort.column}` : '', (v) => {
                  if (!v) return set({ sort: null });
                  const [table, column] = v.split('.');
                  set({ sort: { table, column, direction: d.sort?.direction ?? 'asc' } });
                }, 'Sort by', { allowNone: true })}
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField select label="Direction" value={d.sort?.direction ?? 'asc'} disabled={!d.sort} onChange={(e) => set({ sort: { ...d.sort, direction: e.target.value } })}>
                  <MenuItem value="asc">Ascending (A→Z, oldest first)</MenuItem>
                  <MenuItem value="desc">Descending (Z→A, newest first)</MenuItem>
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  label="Row limit"
                  type="number"
                  value={d.limit}
                  onChange={(e) => set({ limit: e.target.value === '' ? '' : Number(e.target.value) })}
                  error={!!errors.limit}
                  helperText={errors.limit ?? 'Max rows per request (1–1000).'}
                  slotProps={{ input: { endAdornment: <HelpTip k="limit" /> } }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <FormControlLabel
                  sx={{ mt: 0.5 }}
                  control={<Switch checked={d.pagination} onChange={(e) => set({ pagination: e.target.checked })} />}
                  label={<Typography variant="body2">Enable <Term k="pagination">pagination</Term></Typography>}
                />
              </Grid>
            </Grid>
          </Step>

          <Step n={7} title="Access">
            <RadioGroup value={d.access} onChange={(e) => set({ access: e.target.value })}>
              <Paper variant="outlined" sx={{ px: 1.5, py: 1, mb: 1, borderColor: d.access === 'key' ? 'primary.main' : 'divider' }}>
                <FormControlLabel
                  value="key"
                  control={<Radio />}
                  sx={{ alignItems: 'flex-start', m: 0, width: '100%' }}
                  label={
                    <Box sx={{ pt: 0.75 }}>
                      <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}><LockOutlinedIcon sx={{ fontSize: 16 }} /><Typography variant="body2" sx={{ fontWeight: 600 }}>Require an API key (recommended)</Typography></Stack>
                      <Typography variant="body2" color="text.secondary">Callers must send a valid <Term k="apiKey">API key</Term> in the X-API-Key header.</Typography>
                    </Box>
                  }
                />
              </Paper>
              <Paper variant="outlined" sx={{ px: 1.5, py: 1, borderColor: d.access === 'public' ? 'warning.main' : 'divider' }}>
                <FormControlLabel
                  value="public"
                  control={<Radio />}
                  sx={{ alignItems: 'flex-start', m: 0, width: '100%' }}
                  label={
                    <Box sx={{ pt: 0.75 }}>
                      <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}><PublicIcon sx={{ fontSize: 16 }} /><Typography variant="body2" sx={{ fontWeight: 600 }}>Public</Typography></Stack>
                      <Typography variant="body2" color="text.secondary">Anyone with the URL can read this data. Only for information that is safe to publish.</Typography>
                    </Box>
                  }
                />
              </Paper>
            </RadioGroup>
          </Step>

          <Stack direction="row" spacing={1} sx={{ justifyContent: 'flex-end' }}>
            <Button color="inherit" onClick={() => navigate(endpointId ? `/app/endpoints/${endpointId}` : '/app/endpoints')}>Cancel</Button>
            <Button variant="contained" onClick={submit} disabled={save.isPending}>
              {save.isPending ? 'Saving…' : endpointId ? 'Save changes' : 'Create endpoint'}
            </Button>
          </Stack>
        </Stack>
      </Grid>

      <Grid size={{ xs: 12, lg: 5 }}>
        <Box sx={{ position: { lg: 'sticky' }, top: { lg: 24 } }}>
          <Paper variant="outlined">
            <Box sx={{ px: 2, pt: 1.5 }}>
              <Typography variant="h6" component="h2">Preview</Typography>
              <Typography variant="caption" component="p">Updates as you edit. Runs against the first rows of the table; parameters are left empty.</Typography>
            </Box>
            <Tabs value={previewTab} onChange={(_, v) => setPreviewTab(v)} sx={{ px: 2 }}>
              <Tab label="Response" />
              <Tab label="SQL" />
            </Tabs>
            <Box sx={{ p: 2 }}>
              {previewTab === 0 && (
                !d.table || !d.fields.length ? (
                  <Typography variant="body2" color="text.secondary">Choose a table and at least one field.</Typography>
                ) : preview.data?.error ? (
                  <Alert severity="warning">{preview.data.error}</Alert>
                ) : (
                  <Box sx={{ opacity: preview.isFetching ? 0.6 : 1, transition: 'opacity 120ms' }}>
                    <CodeBlock code={JSON.stringify(preview.data ?? {}, null, 2)} maxHeight={560} language="json" />
                  </Box>
                )
              )}
              {previewTab === 1 && <CodeBlock code={buildSql(d)} maxHeight={560} language="sql" />}
            </Box>
          </Paper>
        </Box>
      </Grid>
    </Grid>
  );
}

export default function EndpointBuilderPage() {
  const { id } = useParams();
  const [search] = useSearchParams();
  const { can } = useSession();
  const existing = useEndpoint(id);
  const prefillSource = useDataSource(search.get('source') ?? '');

  if (!can('endpoints.manage')) {
    return <><PageHeader title="New endpoint" back={{ to: '/app/endpoints', label: 'Endpoints' }} /><Alert severity="warning">Your role can view endpoints but not create or edit them. Ask an admin for the Developer role.</Alert></>;
  }

  if (id) {
    if (existing.isPending) return <Loading />;
    if (existing.error) return <ErrorState error={existing.error} />;
    const ep = Object.fromEntries(Object.keys(EMPTY).map((k) => [k, existing.data[k] ?? EMPTY[k]]));
    return (
      <>
        <PageHeader title={`Edit ${ep.name}`} back={{ to: `/app/endpoints/${id}`, label: ep.name }} />
        <Builder key={id} endpointId={id} initial={{ ...EMPTY, ...ep, filters: ep.filters.map((f) => ({ ...f, id: f.id ?? newFilterId() })) }} />
      </>
    );
  }

  const sourceId = search.get('source');
  const table = search.get('table');
  if (sourceId && prefillSource.isPending) return <Loading />;
  let initial = EMPTY;
  const t = prefillSource.data?.tables.find((x) => x.name === table);
  if (prefillSource.data) initial = { ...EMPTY, dataSourceId: sourceId };
  if (t) initial = { ...initial, table, path: autoPath(table), name: autoName(table), fields: t.columns.map((c) => ({ table, column: c.name, alias: c.name })) };

  return (
    <>
      <PageHeader
        title="New endpoint"
        description="Turn a table into a JSON endpoint. No SQL needed; the query is generated for you."
        back={{ to: '/app/endpoints', label: 'Endpoints' }}
      />
      <Builder initial={initial} />
    </>
  );
}
