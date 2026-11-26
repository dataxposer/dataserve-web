import { useState } from 'react';
import {
  Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid, IconButton, ListItemText, Menu, MenuItem, Paper, Select, Stack, Tab,
  Table, TableBody, TableCell, TableHead, TableRow, Tabs, TextField, Tooltip, Typography,
} from '@mui/material';
import PersonAddAltOutlinedIcon from '@mui/icons-material/PersonAddAltOutlined';
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import CheckIcon from '@mui/icons-material/Check';
import RemoveIcon from '@mui/icons-material/Remove';
import { useChangeRole, useInvitations, useInviteMember, useMembers, useRemoveMember, useRevokeInvitation } from '../api/hooks';
import { useSession } from '../app/contexts';
import { ErrorState, Loading, PageHeader, RoleChip, UserAvatar } from '../components/common';
import { ConfirmDialog } from '../components/feedback';
import { useToast } from '../app/contexts';
import { Term } from '../components/Term';
import { PERMISSIONS, ROLES, ROLE_INFO, assignableRoles, canManageMember } from '../lib/permissions';
import { formatDate, timeAgo } from '../lib/format';

function RoleOptions(roles) {
  return roles.map((r) => (
    <MenuItem key={r} value={r} sx={{ alignItems: 'flex-start', py: 1 }}>
      <ListItemText primary={ROLE_INFO[r].label} secondary={ROLE_INFO[r].summary} slotProps={{ primary: { fontSize: '0.875rem', fontWeight: 500 }, secondary: { fontSize: '0.75rem' } }} sx={{ my: 0 }} />
    </MenuItem>
  ));
}

function InviteDialog({ onClose }) {
  const { role: myRole, org } = useSession();
  const roles = assignableRoles(myRole);
  const [form, setForm] = useState({ email: '', role: 'developer' });
  const invite = useInviteMember();
  const toast = useToast();
  const submit = (e) => {
    e.preventDefault();
    invite.mutate(form, { onSuccess: () => { toast(`Invitation sent to ${form.email}`); onClose(); } });
  };
  return (
    <Dialog open onClose={onClose} maxWidth="xs" fullWidth component="form" onSubmit={submit}>
      <DialogTitle>Invite to {org.name}</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          They will see the invitation when they sign in or sign up with this email.
        </Typography>
        <Stack spacing={2}>
          <TextField autoFocus label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={!!invite.error?.fields?.email} helperText={invite.error?.fields?.email} />
          <TextField select label="Role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} slotProps={{ select: { renderValue: (v) => ROLE_INFO[v].label } }}>
            {RoleOptions(roles)}
          </TextField>
          <Typography variant="body2" color="text.secondary">{ROLE_INFO[form.role].description}</Typography>
        </Stack>
        {invite.error && !invite.error.fields && <Alert severity="error" sx={{ mt: 2 }}>{invite.error.message}</Alert>}
      </DialogContent>
      <DialogActions>
        <Button color="inherit" onClick={onClose}>Cancel</Button>
        <Button type="submit" variant="contained" disabled={invite.isPending || !form.email}>{invite.isPending ? 'Sending…' : 'Send invitation'}</Button>
      </DialogActions>
    </Dialog>
  );
}

function MembersTab() {
  const { user, role: myRole } = useSession();
  const members = useMembers();
  const changeRole = useChangeRole();
  const remove = useRemoveMember();
  const toast = useToast();
  const [menu, setMenu] = useState(null);
  const [removing, setRemoving] = useState(null);

  if (members.isPending) return <Loading />;
  if (members.error) return <ErrorState error={members.error} onRetry={members.refetch} />;

  const onRoleChange = (m, role) =>
    changeRole.mutate({ membershipId: m.id, role }, {
      onSuccess: () => toast(`${m.user.name} is now ${ROLE_INFO[role].label === 'Admin' || ROLE_INFO[role].label === 'Owner' ? 'an' : 'a'} ${ROLE_INFO[role].label}`),
      onError: (err) => toast(err.message, 'error'),
    });

  return (
    <>
      <Paper variant="outlined" sx={{ overflowX: 'auto' }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Member</TableCell>
              <TableCell sx={{ width: 200 }}>Role</TableCell>
              <TableCell>Joined</TableCell>
              <TableCell sx={{ width: 56 }} />
            </TableRow>
          </TableHead>
          <TableBody>
            {members.data.map((m) => {
              const isMe = m.user.id === user.id;
              const manageable = !isMe && canManageMember(myRole, m.role);
              return (
                <TableRow key={m.id}>
                  <TableCell>
                    <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                      <UserAvatar name={m.user.name} size={32} />
                      <Box sx={{ minWidth: 0 }}>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>{m.user.name}{isMe && <Typography component="span" variant="caption"> (you)</Typography>}</Typography>
                        <Typography variant="caption">{m.user.email}</Typography>
                      </Box>
                    </Stack>
                  </TableCell>
                  <TableCell>
                    {manageable ? (
                      <Select
                        value={m.role}
                        fullWidth
                        disabled={changeRole.isPending}
                        onChange={(e) => onRoleChange(m, e.target.value)}
                        renderValue={(v) => ROLE_INFO[v].label}
                        inputProps={{ 'aria-label': `Role for ${m.user.name}` }}
                      >
                        {RoleOptions(assignableRoles(myRole))}
                      </Select>
                    ) : (
                      <Tooltip title={isMe ? 'You cannot change your own role.' : m.role === 'owner' ? 'Only owners can change an owner.' : ''}>
                        <span><RoleChip role={m.role} /></span>
                      </Tooltip>
                    )}
                  </TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap', color: 'text.secondary' }}>{formatDate(m.joinedAt)}</TableCell>
                  <TableCell align="right">
                    {manageable && (
                      <IconButton size="small" aria-label={`Actions for ${m.user.name}`} onClick={(e) => setMenu({ anchor: e.currentTarget, member: m })}>
                        <MoreHorizIcon fontSize="small" />
                      </IconButton>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Paper>
      <Menu anchorEl={menu?.anchor} open={!!menu} onClose={() => setMenu(null)}>
        <MenuItem sx={{ color: 'error.main' }} onClick={() => { setRemoving(menu.member); setMenu(null); }}>Remove from organization</MenuItem>
      </Menu>
      <ConfirmDialog
        open={!!removing}
        title={`Remove ${removing?.user.name}?`}
        confirmLabel="Remove member"
        loading={remove.isPending}
        error={remove.error}
        onClose={() => { setRemoving(null); remove.reset(); }}
        onConfirm={() => remove.mutate(removing.id, { onSuccess: () => { toast(`${removing.user.name} removed`); setRemoving(null); } })}
      >
        They lose access to this organization immediately. Endpoints and keys they created keep working.
      </ConfirmDialog>
    </>
  );
}

function InvitationsTab({ canManage }) {
  const invitations = useInvitations();
  const revoke = useRevokeInvitation();
  const toast = useToast();
  if (invitations.isPending) return <Loading />;
  if (invitations.error) return <ErrorState error={invitations.error} />;
  if (!invitations.data.length) return <Typography variant="body2" color="text.secondary">No pending invitations.</Typography>;
  return (
    <Paper variant="outlined" sx={{ overflowX: 'auto' }}>
      <Table>
        <TableHead><TableRow><TableCell>Email</TableCell><TableCell>Role</TableCell><TableCell>Invited</TableCell><TableCell /></TableRow></TableHead>
        <TableBody>
          {invitations.data.map((i) => (
            <TableRow key={i.id}>
              <TableCell>
                <Typography variant="body2">{i.email}</Typography>
                <Typography variant="caption">{i.hasAccount ? 'Has an account. Will see it on next sign-in.' : 'No account yet. Will see it after signing up.'}</Typography>
              </TableCell>
              <TableCell><RoleChip role={i.role} /></TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>{timeAgo(i.createdAt)}<Typography variant="caption" component="div">by {i.invitedByName}</Typography></TableCell>
              <TableCell align="right">
                {canManage && <Button size="small" color="error" disabled={revoke.isPending} onClick={() => revoke.mutate(i.id, { onSuccess: () => toast('Invitation revoked') })}>Revoke</Button>}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Paper>
  );
}

function RolesTab() {
  const { role: myRole } = useSession();
  return (
    <Stack spacing={3}>
      <Grid container spacing={2}>
        {ROLES.map((r) => (
          <Grid key={r} size={{ xs: 12, sm: 6, lg: 3 }}>
            <Paper variant="outlined" sx={{ p: 2, height: '100%', borderColor: r === myRole ? 'primary.main' : 'divider' }}>
              <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6" component="h3">{ROLE_INFO[r].label}</Typography>
                {r === myRole && <Typography variant="caption" color="primary">Your role</Typography>}
              </Stack>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{ROLE_INFO[r].description}</Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>
      <Paper variant="outlined" sx={{ overflowX: 'auto' }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Permission</TableCell>
              {ROLES.map((r) => <TableCell key={r} align="center">{ROLE_INFO[r].label}</TableCell>)}
            </TableRow>
          </TableHead>
          <TableBody>
            {PERMISSIONS.map((p) => (
              <TableRow key={p.key}>
                <TableCell>{p.label}</TableCell>
                {ROLES.map((r) => (
                  <TableCell key={r} align="center">
                    {p.roles.includes(r)
                      ? <CheckIcon sx={{ fontSize: 18, color: 'success.main' }} aria-label="Allowed" />
                      : <RemoveIcon sx={{ fontSize: 16, color: 'text.disabled' }} aria-label="Not allowed" />}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
      <Typography variant="body2" color="text.secondary">
        Every organization needs at least one owner. Admins can manage everyone except owners.
      </Typography>
    </Stack>
  );
}

export default function MembersPage() {
  const { can } = useSession();
  const invitations = useInvitations();
  const [tab, setTab] = useState(0);
  const [inviting, setInviting] = useState(false);
  const canManage = can('members.manage');
  const pending = invitations.data?.length ?? 0;

  return (
    <>
      <PageHeader
        title="Members & roles"
        description={<>Who has access to this organization and what their <Term k="role">role</Term> lets them do.</>}
        actions={canManage
          ? <Button variant="contained" startIcon={<PersonAddAltOutlinedIcon />} onClick={() => setInviting(true)}>Invite member</Button>
          : <Tooltip title="Only owners and admins can invite people."><span><Button variant="contained" disabled startIcon={<PersonAddAltOutlinedIcon />}>Invite member</Button></span></Tooltip>}
      />
      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2.5 }}>
        <Tab label="Members" />
        <Tab label={pending ? `Invitations (${pending})` : 'Invitations'} />
        <Tab label="Roles & permissions" />
      </Tabs>
      {tab === 0 && <MembersTab />}
      {tab === 1 && <InvitationsTab canManage={canManage} />}
      {tab === 2 && <RolesTab />}
      {inviting && <InviteDialog onClose={() => setInviting(false)} />}
    </>
  );
}
