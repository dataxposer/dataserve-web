import { useState } from 'react';
import {
  Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Paper, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import KeyOutlinedIcon from '@mui/icons-material/KeyOutlined';
import { useApiKeys, useCreateApiKey, useRevokeApiKey } from '../api/hooks';
import { useSession } from '../app/contexts';
import { CodeBlock, CopyField, EmptyState, ErrorState, Loading, Mono, PageHeader, StatusDot } from '../components/common';
import { ConfirmDialog } from '../components/feedback';
import { useToast } from '../app/contexts';
import { Term } from '../components/Term';
import { formatDate, timeAgo } from '../lib/format';

function CreateKeyDialog({ onClose }) {
  const [name, setName] = useState('');
  const create = useCreateApiKey();
  const created = create.data;

  return (
    <Dialog open onClose={created ? onClose : undefined} maxWidth="sm" fullWidth component="form" onSubmit={(e) => { e.preventDefault(); create.mutate({ name }); }}>
      <DialogTitle>{created ? 'Copy your new key' : 'Create API key'}</DialogTitle>
      <DialogContent>
        {!created ? (
          <>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Create one key per app or service, so you can revoke one without breaking the others.
            </Typography>
            <TextField autoFocus label="Name" placeholder="e.g. Mobile app (production)" value={name} onChange={(e) => setName(e.target.value)} error={!!create.error} helperText={create.error?.message} />
          </>
        ) : (
          <>
            <Alert severity="warning" sx={{ mb: 2 }}>This is the only time the full key is shown. Store it somewhere safe, such as your app's secret manager.</Alert>
            <CopyField value={created.secret} />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2, mb: 1 }}>Send it with every request:</Typography>
            <CodeBlock code={`X-API-Key: ${created.secret}`} />
          </>
        )}
      </DialogContent>
      <DialogActions>
        {created ? (
          <Button variant="contained" onClick={onClose}>I've saved it</Button>
        ) : (
          <>
            <Button color="inherit" onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={!name.trim() || create.isPending}>{create.isPending ? 'Creating…' : 'Create key'}</Button>
          </>
        )}
      </DialogActions>
    </Dialog>
  );
}

export default function ApiKeysPage() {
  const { can } = useSession();
  const keys = useApiKeys();
  const revoke = useRevokeApiKey();
  const [creating, setCreating] = useState(false);
  const [revoking, setRevoking] = useState(null);
  const toast = useToast();
  const canManage = can('apikeys.manage');

  return (
    <>
      <PageHeader
        title="API keys"
        description={<>Apps authenticate to protected endpoints with an <Term k="apiKey">API key</Term>. Keys work for every endpoint in this organization.</>}
        actions={canManage && <Button variant="contained" startIcon={<AddIcon />} onClick={() => setCreating(true)}>Create key</Button>}
      />
      {!canManage && <Alert severity="info" sx={{ mb: 2 }}>Your role can see keys but not create or revoke them.</Alert>}
      {keys.isPending && <Loading />}
      {keys.error && <ErrorState error={keys.error} onRetry={keys.refetch} />}
      {keys.data?.length === 0 && (
        <EmptyState icon={<KeyOutlinedIcon />} title="No API keys" description="Create a key for each app that calls your endpoints." action={canManage && <Button variant="contained" onClick={() => setCreating(true)}>Create key</Button>} />
      )}
      {keys.data?.length > 0 && (
        <Paper variant="outlined" sx={{ overflowX: 'auto' }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Key</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Last used</TableCell>
                <TableCell>Created</TableCell>
                {canManage && <TableCell />}
              </TableRow>
            </TableHead>
            <TableBody>
              {keys.data.map((k) => (
                <TableRow key={k.id} sx={{ opacity: k.revokedAt ? 0.6 : 1 }}>
                  <TableCell sx={{ fontWeight: 500 }}>{k.name}</TableCell>
                  <TableCell><Mono sx={{ color: 'text.secondary' }}>{k.prefix}</Mono></TableCell>
                  <TableCell>{k.revokedAt ? <StatusDot color="error" label={`Revoked ${formatDate(k.revokedAt)}`} /> : <StatusDot label="Active" />}</TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>{timeAgo(k.lastUsedAt)}</TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>
                    {formatDate(k.createdAt)}
                    <Typography variant="caption" component="div">by {k.createdByName}</Typography>
                  </TableCell>
                  {canManage && (
                    <TableCell align="right">
                      {!k.revokedAt && <Button size="small" color="error" onClick={() => setRevoking(k)}>Revoke</Button>}
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      )}
      <Box sx={{ mt: 3 }}>
        <Typography variant="subtitle2" sx={{ mb: 1 }}>Using a key</Typography>
        <CodeBlock code={'curl -H "X-API-Key: ds_live_…" https://api.dataserve.dev/<org>/v1/<path>'} />
      </Box>
      {creating && <CreateKeyDialog onClose={() => setCreating(false)} />}
      <ConfirmDialog
        open={!!revoking}
        title={`Revoke "${revoking?.name}"?`}
        confirmLabel="Revoke key"
        loading={revoke.isPending}
        error={revoke.error}
        onClose={() => setRevoking(null)}
        onConfirm={() => revoke.mutate(revoking.id, { onSuccess: () => { toast('Key revoked'); setRevoking(null); } })}
      >
        Requests using this key will fail with status 401 immediately. This cannot be undone.
      </ConfirmDialog>
    </>
  );
}
