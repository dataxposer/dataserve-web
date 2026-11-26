import { useState } from 'react';
import {
  Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControlLabel, Grid, MenuItem, Switch, TextField, Typography, Stack, CircularProgress,
} from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import { useCreateDataSource, useTestConnection, useUpdateDataSource } from '../../api/hooks';
import { DB_TYPES } from '../../lib/format';
import { HelpTip, Term } from '../../components/Term';

const EMPTY = { name: '', type: 'postgresql', host: '', port: 5432, database: '', username: '', password: '', ssl: true };

/** Create a data source, or edit the connection of an existing one (`source`). */
export default function ConnectionDialog({ open, onClose, source, onSaved }) {
  const editing = !!source;
  const [form, setForm] = useState(() => (source ? { ...EMPTY, ...source, password: '' } : EMPTY));
  const test = useTestConnection();
  const create = useCreateDataSource();
  const update = useUpdateDataSource();
  const save = editing ? update : create;

  const set = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => {
      const next = { ...f, [key]: value };
      if (key === 'type') next.port = DB_TYPES.find((d) => d.value === value)?.port ?? f.port;
      return next;
    });
    test.reset();
    save.reset();
  };

  const close = () => {
    if (save.isPending) return;
    onClose();
  };

  const submit = (e) => {
    e.preventDefault();
    const onSuccess = (ds) => {
      onSaved?.(ds);
      onClose();
    };
    if (editing) update.mutate({ id: source.id, config: form }, { onSuccess });
    else create.mutate(form, { onSuccess });
  };

  const result = test.data;
  const canTest = form.host && form.database && form.username;

  return (
    <Dialog open={open} onClose={close} maxWidth="sm" fullWidth component="form" onSubmit={submit}>
      <DialogTitle>{editing ? 'Edit connection' : 'Connect a database'}</DialogTitle>
      <DialogContent>
        <Alert severity="info" sx={{ mb: 2.5 }}>
          Use a <Term k="readOnlyUser">read-only database user</Term>. DataServe only runs SELECT queries.
        </Alert>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 7 }}>
            <TextField label="Display name" placeholder="e.g. Store production" value={form.name} onChange={set('name')} required error={!!save.error?.fields?.name} helperText={save.error?.fields?.name ?? 'How your team will recognize it.'} autoFocus />
          </Grid>
          <Grid size={{ xs: 12, sm: 5 }}>
            <TextField select label="Database type" value={form.type} onChange={set('type')}>
              {DB_TYPES.map((d) => <MenuItem key={d.value} value={d.value}>{d.label}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid size={{ xs: 8, sm: 9 }}>
            <TextField
              label="Host"
              placeholder="db.example.com"
              value={form.host}
              onChange={set('host')}
              required
              slotProps={{ input: { endAdornment: <HelpTip k="host" /> } }}
            />
          </Grid>
          <Grid size={{ xs: 4, sm: 3 }}>
            <TextField label="Port" type="number" value={form.port} onChange={set('port')} required slotProps={{ input: { endAdornment: <HelpTip k="port" /> } }} />
          </Grid>
          <Grid size={12}>
            <TextField label="Database name" placeholder="store" value={form.database} onChange={set('database')} required />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField label="Username" autoComplete="off" value={form.username} onChange={set('username')} required />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              label="Password"
              type="password"
              autoComplete="new-password"
              value={form.password}
              onChange={set('password')}
              placeholder={editing ? 'Unchanged' : ''}
              helperText={editing ? 'Leave empty to keep the current password.' : 'Stored encrypted. Never shown again.'}
              required={!editing}
            />
          </Grid>
          <Grid size={12}>
            <FormControlLabel
              control={<Switch checked={form.ssl} onChange={set('ssl')} />}
              label={<Typography variant="body2">Require <Term k="ssl">SSL</Term></Typography>}
            />
          </Grid>
        </Grid>

        <Box sx={{ mt: 2 }} aria-live="polite">
          {test.isPending && (
            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', color: 'text.secondary' }}>
              <CircularProgress size={14} /> <Typography variant="body2">Connecting to {form.host}…</Typography>
            </Stack>
          )}
          {result?.ok && (
            <Alert icon={<CheckCircleOutlineIcon />} severity="success">
              {result.message} in {result.latencyMs} ms. Found {result.tableCount} tables.
            </Alert>
          )}
          {result && !result.ok && <Alert severity="error">{result.message}</Alert>}
          {save.error && !save.error.fields && <Alert severity="error">{save.error.message}</Alert>}
        </Box>
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'space-between' }}>
        <Button variant="outlined" disabled={!canTest || test.isPending} onClick={() => test.mutate({ config: form, existingId: source?.id })}>
          Test connection
        </Button>
        <Stack direction="row" spacing={1}>
          <Button color="inherit" onClick={close}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={save.isPending || !canTest || !form.name}>
            {save.isPending ? 'Connecting…' : editing ? 'Save' : 'Connect'}
          </Button>
        </Stack>
      </DialogActions>
    </Dialog>
  );
}
