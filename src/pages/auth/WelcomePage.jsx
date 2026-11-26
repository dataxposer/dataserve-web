import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Paper, Stack, TextField, Typography, Divider, Link } from '@mui/material';
import AuthLayout from './AuthLayout';
import { useSession } from '../../app/contexts';
import { useAcceptInvitation, useCreateOrg, useDeclineInvitation, useLogout } from '../../api/hooks';
import { RoleChip } from '../../components/common';
import { OrgAvatar } from '../../layout/AppLayout';
import { ROLE_INFO } from '../../lib/permissions';
import { timeAgo } from '../../lib/format';
import { useToast } from '../../app/contexts';

export function InvitationList({ onAccepted }) {
  const { invitations } = useSession();
  const accept = useAcceptInvitation();
  const decline = useDeclineInvitation();
  const toast = useToast();
  const busy = accept.isPending || decline.isPending;
  if (!invitations.length) return null;
  return (
    <Paper variant="outlined">
      {invitations.map((inv, i) => (
        <Box key={inv.id}>
          {i > 0 && <Divider />}
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ p: 2, alignItems: { sm: 'center' } }}>
            <Stack direction="row" spacing={1.5} sx={{ flex: 1, alignItems: 'center', minWidth: 0 }}>
              <OrgAvatar name={inv.org.name} size={34} />
              <Box sx={{ minWidth: 0 }}>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{inv.org.name}</Typography>
                  <RoleChip role={inv.role} />
                </Stack>
                <Typography variant="caption">
                  Invited by {inv.invitedBy} · {timeAgo(inv.createdAt)} · {ROLE_INFO[inv.role].summary}
                </Typography>
              </Box>
            </Stack>
            <Stack direction="row" spacing={1}>
              <Button size="small" color="inherit" disabled={busy} onClick={() => decline.mutate(inv.id, { onSuccess: () => toast('Invitation declined', 'info') })}>Decline</Button>
              <Button
                size="small"
                variant="contained"
                disabled={busy}
                onClick={() => accept.mutate(inv.id, { onSuccess: (org) => { toast(`You joined ${org.name}`); onAccepted?.(org); } })}
              >
                Accept
              </Button>
            </Stack>
          </Stack>
        </Box>
      ))}
    </Paper>
  );
}

export default function WelcomePage() {
  const { user, memberships, invitations, switchOrg } = useSession();
  const [name, setName] = useState('');
  const create = useCreateOrg();
  const logout = useLogout();
  const navigate = useNavigate();

  const enter = (org) => {
    switchOrg(org.id);
    navigate('/app');
  };

  return (
    <AuthLayout width={560}>
      <Typography variant="h3" component="h1">
        {memberships.length ? 'Invitations' : `Welcome, ${user.name.split(' ')[0]}`}
      </Typography>
      <Typography color="text.secondary" sx={{ mt: 0.75, mb: 3 }}>
        {memberships.length
          ? 'Join another organization you were invited to.'
          : 'Everything in DataServe lives inside an organization. Join one you were invited to, or create your own.'}
      </Typography>

      {invitations.length > 0 && (
        <Box sx={{ mb: 4 }}>
          <Typography variant="subtitle2" sx={{ mb: 1 }}>Pending invitations</Typography>
          <InvitationList onAccepted={enter} />
        </Box>
      )}
      {memberships.length > 0 && invitations.length === 0 && (
        <Alert severity="info" sx={{ mb: 3 }}>You have no pending invitations.</Alert>
      )}

      {memberships.length === 0 && (
        <Paper variant="outlined" sx={{ p: 2.5 }} component="form" onSubmit={(e) => { e.preventDefault(); create.mutate({ name }, { onSuccess: enter }); }}>
          <Typography variant="h6" component="h2">Create an organization</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25, mb: 2 }}>
            Usually your company or team name. You can rename it later.
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <TextField label="Organization name" value={name} onChange={(e) => setName(e.target.value)} error={!!create.error} helperText={create.error?.fields?.name ?? create.error?.message} />
            <Button type="submit" variant="contained" disabled={create.isPending || !name.trim()} sx={{ flexShrink: 0, height: 40 }}>
              {create.isPending ? 'Creating…' : 'Create'}
            </Button>
          </Stack>
        </Paper>
      )}

      <Typography variant="body2" color="text.secondary" sx={{ mt: 3 }}>
        {memberships.length > 0 ? (
          <Link component="button" onClick={() => navigate('/app')}>Back to dashboard</Link>
        ) : (
          <>Signed in as {user.email}. <Link component="button" onClick={() => logout.mutate()}>Sign out</Link></>
        )}
      </Typography>
    </AuthLayout>
  );
}
