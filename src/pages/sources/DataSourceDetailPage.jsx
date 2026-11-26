import { useMemo, useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import {
  Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton, InputAdornment, List, ListItemButton, Paper,
  Stack, Tab, Table, TableBody, TableCell, TableHead, TableRow, Tabs, TextField, Tooltip, Typography,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import SyncIcon from '@mui/icons-material/Sync';
import KeyIcon from '@mui/icons-material/Key';
import LinkIcon from '@mui/icons-material/Link';
import AddIcon from '@mui/icons-material/Add';
import {
  useCheckDataSource, useDataSource, useDeleteDataSource, useEndpoints, useSyncSchema, useTablePreview, useUpdateMetadata,
} from '../../api/hooks';
import { useSession } from '../../app/contexts';
import { DetailList, ErrorState, Loading, MethodBadge, Mono, PageHeader, Section, StatusDot } from '../../components/common';
import { ConfirmDialog } from '../../components/feedback';
import { useToast } from '../../app/contexts';
import { HelpTip, Term } from '../../components/Term';
import { dbLabel, formatDate, timeAgo } from '../../lib/format';
import ConnectionDialog from './ConnectionDialog';

function MetadataDialog({ target, onClose, sourceId }) {
  const [form, setForm] = useState({ businessName: target.businessName ?? '', description: target.description ?? '' });
  const update = useUpdateMetadata();
  const toast = useToast();
  const label = target.column ? `${target.table}.${target.column}` : target.table;
  const save = (e) => {
    e.preventDefault();
    update.mutate({ id: sourceId, table: target.table, column: target.column, ...form }, {
      onSuccess: () => {
        toast('Description saved');
        onClose();
      },
    });
  };
  return (
    <Dialog open onClose={onClose} maxWidth="xs" fullWidth component="form" onSubmit={save}>
      <DialogTitle>Describe <Mono sx={{ fontSize: 'inherit' }}>{label}</Mono></DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Helps teammates understand the data when building endpoints. This does not change your database.
        </Typography>
        <Stack spacing={2}>
          <TextField label="Business name" placeholder={target.column ? 'e.g. Signup date' : 'e.g. Customers'} value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} autoFocus />
          <TextField label="Description" multiline minRows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </Stack>
        {update.error && <Alert severity="error" sx={{ mt: 2 }}>{update.error.message}</Alert>}
      </DialogContent>
      <DialogActions>
        <Button color="inherit" onClick={onClose}>Cancel</Button>
        <Button type="submit" variant="contained" disabled={update.isPending}>Save</Button>
      </DialogActions>
    </Dialog>
  );
}

function SampleRows({ sourceId, table }) {
  const preview = useTablePreview(sourceId, table.name);
  if (preview.isPending) return <Loading height={160} />;
  if (preview.error) return <ErrorState error={preview.error} />;
  const cols = table.columns.map((c) => c.name);
  return (
    <>
      <Typography variant="caption" component="p" sx={{ px: 2, py: 1 }}>
        Showing {preview.data.rows.length} of {preview.data.total} rows.
      </Typography>
      <Box sx={{ overflowX: 'auto', maxHeight: 460 }}>
        <Table size="small" stickyHeader>
          <TableHead><TableRow>{cols.map((c) => <TableCell key={c}><Mono>{c}</Mono></TableCell>)}</TableRow></TableHead>
          <TableBody>
            {preview.data.rows.map((r, i) => (
              <TableRow key={i}>
                {cols.map((c) => (
                  <TableCell key={c} sx={{ whiteSpace: 'nowrap', fontFamily: (t) => t.palette.custom.mono, fontSize: '0.8rem' }}>
                    {r[c] === null ? <Box component="span" sx={{ color: 'text.disabled' }}>null</Box> : String(r[c])}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Box>
    </>
  );
}

function TableExplorer({ source }) {
  const { can } = useSession();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(source.tables[0]?.name);
  const [tab, setTab] = useState(0);
  const [editing, setEditing] = useState(null);
  const canDescribe = can('endpoints.manage');

  const tables = useMemo(
    () => source.tables.filter((t) => `${t.name} ${t.businessName}`.toLowerCase().includes(query.toLowerCase())),
    [source.tables, query],
  );
  const table = source.tables.find((t) => t.name === selected);

  return (
    <Grid container spacing={2}>
      <Grid size={{ xs: 12, md: 3.5 }}>
        <Paper variant="outlined">
          <Box sx={{ p: 1.5 }}>
            <TextField
              placeholder="Filter tables"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 18 }} /></InputAdornment> } }}
            />
          </Box>
          <List dense sx={{ px: 1, pb: 1, pt: 0, maxHeight: 520, overflowY: 'auto' }}>
            {tables.map((t) => (
              <ListItemButton key={t.name} selected={t.name === selected} onClick={() => { setSelected(t.name); setTab(0); }} sx={{ py: 0.75, '&.Mui-selected': { bgcolor: 'action.selected' } }}>
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Mono sx={{ display: 'block' }}>{t.name}</Mono>
                  <Typography variant="caption">{t.businessName ? `${t.businessName} · ` : ''}{t.columns.length} columns · {t.rowCount} rows</Typography>
                </Box>
              </ListItemButton>
            ))}
            {tables.length === 0 && <Typography variant="body2" color="text.secondary" sx={{ p: 1 }}>No tables match.</Typography>}
          </List>
        </Paper>
      </Grid>
      <Grid size={{ xs: 12, md: 8.5 }}>
        {table && (
          <Paper variant="outlined">
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ p: 2, pb: 1, justifyContent: 'space-between' }}>
              <Box sx={{ minWidth: 0 }}>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                  <Typography variant="h6" component="h3"><Mono sx={{ fontSize: '1rem', fontWeight: 600 }}>{table.schema}.{table.name}</Mono></Typography>
                  {canDescribe && (
                    <Tooltip title="Edit business name and description">
                      <IconButton size="small" onClick={() => setEditing({ table: table.name, businessName: table.businessName, description: table.description })}><EditOutlinedIcon sx={{ fontSize: 16 }} /></IconButton>
                    </Tooltip>
                  )}
                </Stack>
                <Typography variant="body2" color="text.secondary">
                  {table.businessName && <b>{table.businessName}. </b>}{table.description || 'No description.'}
                </Typography>
              </Box>
              {can('endpoints.manage') && (
                <Button size="small" variant="outlined" startIcon={<AddIcon />} component={RouterLink} to={`/app/endpoints/new?source=${source.id}&table=${table.name}`} sx={{ flexShrink: 0, alignSelf: 'flex-start' }}>
                  Create endpoint
                </Button>
              )}
            </Stack>
            <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ px: 2 }}>
              <Tab label={`Columns (${table.columns.length})`} />
              <Tab label="Sample rows" />
            </Tabs>
            {tab === 0 && (
              <Box sx={{ overflowX: 'auto' }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Column</TableCell>
                      <TableCell>Type</TableCell>
                      <TableCell>Business name <HelpTip k="businessName" size={13} /></TableCell>
                      <TableCell>Description</TableCell>
                      {canDescribe && <TableCell width={40} />}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {table.columns.map((c) => (
                      <TableRow key={c.name} hover>
                        <TableCell sx={{ whiteSpace: 'nowrap' }}>
                          <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
                            <Mono>{c.name}</Mono>
                            {c.primaryKey && <Tooltip title="Primary key: uniquely identifies each row."><KeyIcon sx={{ fontSize: 14, color: 'warning.main' }} /></Tooltip>}
                            {c.references && <Tooltip title={`Foreign key → ${c.references.table}.${c.references.column}`}><LinkIcon sx={{ fontSize: 15, color: 'text.secondary' }} /></Tooltip>}
                          </Stack>
                        </TableCell>
                        <TableCell><Mono sx={{ color: 'text.secondary' }}>{c.type}</Mono></TableCell>
                        <TableCell>{c.businessName || <Box component="span" sx={{ color: 'text.disabled' }}>—</Box>}</TableCell>
                        <TableCell sx={{ color: 'text.secondary', maxWidth: 260 }}>{c.description || <Box component="span" sx={{ color: 'text.disabled' }}>—</Box>}</TableCell>
                        {canDescribe && (
                          <TableCell padding="none">
                            <IconButton size="small" aria-label={`Describe ${c.name}`} onClick={() => setEditing({ table: table.name, column: c.name, businessName: c.businessName, description: c.description })}>
                              <EditOutlinedIcon sx={{ fontSize: 16 }} />
                            </IconButton>
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <Typography variant="caption" component="p" sx={{ p: 1.5, px: 2 }}>
                  <KeyIcon sx={{ fontSize: 12, verticalAlign: 'middle', color: 'warning.main' }} /> <Term k="primaryKey">primary key</Term>
                  {'   '}<LinkIcon sx={{ fontSize: 13, verticalAlign: 'middle', ml: 1.5 }} /> <Term k="foreignKey">foreign key</Term>
                </Typography>
              </Box>
            )}
            {tab === 1 && <SampleRows sourceId={source.id} table={table} />}
          </Paper>
        )}
      </Grid>
      {editing && <MetadataDialog target={editing} sourceId={source.id} onClose={() => setEditing(null)} />}
    </Grid>
  );
}

export default function DataSourceDetailPage() {
  const { id } = useParams();
  const { can } = useSession();
  const source = useDataSource(id);
  const endpoints = useEndpoints();
  const check = useCheckDataSource();
  const sync = useSyncSchema();
  const remove = useDeleteDataSource();
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  if (source.isPending) return <Loading />;
  if (source.error) return <><PageHeader title="Data source" back={{ to: '/app/sources', label: 'Data sources' }} /><ErrorState error={source.error} /></>;

  const ds = source.data;
  const used = (endpoints.data ?? []).filter((e) => e.dataSourceId === ds.id);
  const canManage = can('datasources.manage');

  return (
    <>
      <PageHeader
        back={{ to: '/app/sources', label: 'Data sources' }}
        title={ds.name}
        description={`${dbLabel(ds.type)} · ${ds.tables.length} tables · used by ${used.length} endpoint${used.length === 1 ? '' : 's'}`}
        actions={
          <>
            <Button
              variant="outlined"
              disabled={check.isPending}
              onClick={() => check.mutate(ds.id, { onSuccess: (r) => toast(r.ok ? `${r.message} (${r.latencyMs} ms)` : r.message, r.ok ? 'success' : 'error') })}
            >
              {check.isPending ? 'Testing…' : 'Test connection'}
            </Button>
            {canManage && (
              <>
                <Tooltip title="Re-read tables and columns from the database. Your descriptions are kept.">
                  <Button variant="outlined" startIcon={<SyncIcon />} disabled={sync.isPending} onClick={() => sync.mutate(ds.id, { onSuccess: (r) => toast(`Schema synced. ${r.tableCount} tables.`) })}>
                    {sync.isPending ? 'Syncing…' : 'Sync schema'}
                  </Button>
                </Tooltip>
                <Button variant="outlined" onClick={() => setEditing(true)}>Edit</Button>
                <Button variant="outlined" color="error" onClick={() => setDeleting(true)}>Delete</Button>
              </>
            )}
          </>
        }
      />

      {ds.status === 'error' && <Alert severity="error" sx={{ mb: 3 }}>Last connection test failed: {ds.statusMessage}</Alert>}

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, md: 7 }}>
          <Section title="Connection" sx={{ height: '100%' }}>
            <DetailList
              items={[
                ['Status', ds.status === 'connected' ? <StatusDot label="Connected" /> : <StatusDot color="error" label="Unreachable" />],
                [<>Host <HelpTip k="host" size={13} /></>, <Mono>{ds.host}:{ds.port}</Mono>],
                ['Database', <Mono>{ds.database}</Mono>],
                ['User', <Mono>{ds.username}</Mono>],
                [<>SSL <HelpTip k="ssl" size={13} /></>, ds.ssl ? 'Required' : <Box component="span" sx={{ color: 'warning.main' }}>Off. Traffic is not encrypted.</Box>],
              ]}
            />
          </Section>
        </Grid>
        <Grid size={{ xs: 12, md: 5 }}>
          <Section title="Details" sx={{ height: '100%' }}>
            <DetailList
              items={[
                [<>Schema synced <HelpTip k="introspection" size={13} /></>, timeAgo(ds.lastSyncedAt)],
                ['Added by', ds.createdByName],
                ['Added on', formatDate(ds.createdAt)],
              ]}
            />
          </Section>
        </Grid>
      </Grid>

      <Typography variant="h5" component="h2" sx={{ mb: 1.5 }}>Tables</Typography>
      <TableExplorer key={ds.lastSyncedAt} source={ds} />

      <Typography variant="h5" component="h2" sx={{ mt: 4, mb: 1.5 }}>Endpoints using this source</Typography>
      {used.length === 0 ? (
        <Typography variant="body2" color="text.secondary">None yet.</Typography>
      ) : (
        <Paper variant="outlined">
          <List disablePadding>
            {used.map((e) => (
              <ListItemButton key={e.id} component={RouterLink} to={`/app/endpoints/${e.id}`} sx={{ borderRadius: 0, borderTop: 1, borderColor: 'divider', '&:first-of-type': { borderTop: 0 }, gap: 1.5 }}>
                <MethodBadge /><Mono>{e.path}</Mono>
                <Typography variant="body2" color="text.secondary" noWrap sx={{ flex: 1 }}>{e.name}</Typography>
                {e.status !== 'active' && <StatusDot color="warning" label="Disabled" />}
              </ListItemButton>
            ))}
          </List>
        </Paper>
      )}

      {editing && <ConnectionDialog open source={ds} onClose={() => setEditing(false)} onSaved={() => toast('Connection updated')} />}
      <ConfirmDialog
        open={deleting}
        title={`Delete ${ds.name}?`}
        confirmLabel="Delete data source"
        confirmText={used.length ? ds.name : undefined}
        loading={remove.isPending}
        error={remove.error}
        onClose={() => setDeleting(false)}
        onConfirm={() => remove.mutate(ds.id, { onSuccess: () => { toast(`${ds.name} deleted`); navigate('/app/sources'); } })}
      >
        {used.length
          ? `This also deletes ${used.length} endpoint${used.length === 1 ? '' : 's'} built on it. Apps calling them will start receiving 404 errors.`
          : 'DataServe will forget the connection details. Your database is not changed.'}
      </ConfirmDialog>
    </>
  );
}
