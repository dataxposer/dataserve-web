import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Button, FormControlLabel, Paper, Radio, RadioGroup, Stack, Tab, Tabs, TextField, Typography, Divider } from '@mui/material';
import { useSession } from '../app/contexts';
import { useChangePassword, useDeleteOrg, useLeaveOrg, useResetDemo, useUpdateOrg, useUpdateProfile } from '../api/hooks';
import { DetailList, Mono, PageHeader, RoleChip, Section } from '../components/common';
import { ConfirmDialog } from '../components/feedback';
import { useToast } from '../app/contexts';
import { useThemeMode } from '../app/contexts';
import { endpointUrl, formatDate } from '../lib/format';

function ProfileTab() {
  const { user } = useSession();
  const [name, setName] = useState(user.name);
  const [pw, setPw] = useState({ current: '', next: '' });
  const profile = useUpdateProfile();
  const password = useChangePassword();
  const toast = useToast();

  return (
    <Stack spacing={2} sx={{ maxWidth: 640 }}>
      <Section title="Profile">
        <Stack component="form" spacing={2} onSubmit={(e) => { e.preventDefault(); profile.mutate({ name }, { onSuccess: () => toast('Profile updated') }); }}>
          <TextField label="Full name" value={name} onChange={(e) => setName(e.target.value)} error={!!profile.error} helperText={profile.error?.message} />
          <TextField label="Email" value={user.email} disabled helperText="Your sign-in email cannot be changed." />
          <Box><Button type="submit" variant="contained" disabled={profile.isPending || name === user.name}>Save</Button></Box>
        </Stack>
      </Section>
      <Section title="Password">
        <Stack
          component="form"
          spacing={2}
          onSubmit={(e) => { e.preventDefault(); password.mutate(pw, { onSuccess: () => { toast('Password changed'); setPw({ current: '', next: '' }); } }); }}
        >
          <TextField label="Current password" type="password" autoComplete="current-password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} error={!!password.error?.fields?.current} helperText={password.error?.fields?.current} />
          <TextField label="New password" type="password" autoComplete="new-password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} error={!!password.error?.fields?.next} helperText={password.error?.fields?.next ?? 'At least 8 characters.'} />
          <Box><Button type="submit" variant="contained" disabled={password.isPending || !pw.current || !pw.next}>Change password</Button></Box>
        </Stack>
      </Section>
    </Stack>
  );
}

function OrganizationTab() {
  const { org, role, can, memberships } = useSession();
  const [name, setName] = useState(org.name);
  const update = useUpdateOrg();
  const leave = useLeaveOrg();
  const del = useDeleteOrg();
  const [confirm, setConfirm] = useState(null);
  const toast = useToast();
  const navigate = useNavigate();

  const exit = (message) => {
    toast(message);
    setConfirm(null);
    navigate(memberships.length > 1 ? '/app' : '/welcome');
  };

  return (
    <Stack spacing={2} sx={{ maxWidth: 640 }}>
      <Section title="General">
        <Stack component="form" spacing={2} onSubmit={(e) => { e.preventDefault(); update.mutate({ name }, { onSuccess: () => toast('Organization renamed') }); }}>
          <TextField label="Organization name" value={name} onChange={(e) => setName(e.target.value)} disabled={!can('org.manage')} error={!!update.error} helperText={update.error?.message ?? (!can('org.manage') ? 'Only owners and admins can rename the organization.' : undefined)} />
          <DetailList
            items={[
              ['Your role', <RoleChip role={role} />],
              ['URL prefix', <Mono>{endpointUrl(org.slug, '')}</Mono>],
              ['Created', formatDate(org.createdAt)],
            ]}
          />
          {can('org.manage') && <Box><Button type="submit" variant="contained" disabled={update.isPending || name === org.name}>Save</Button></Box>}
        </Stack>
      </Section>

      <Paper variant="outlined" sx={{ borderColor: 'error.main' }}>
        <Box sx={{ p: 2.5, pb: 1 }}>
          <Typography variant="h6" component="h2" color="error">Danger zone</Typography>
        </Box>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ px: 2.5, py: 2, justifyContent: 'space-between', alignItems: { sm: 'center' } }}>
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>Leave organization</Typography>
            <Typography variant="body2" color="text.secondary">You will lose access until someone invites you again.</Typography>
          </Box>
          <Button variant="outlined" color="error" onClick={() => setConfirm('leave')} sx={{ flexShrink: 0 }}>Leave</Button>
        </Stack>
        {can('org.delete') && (
          <>
            <Divider />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ px: 2.5, py: 2, justifyContent: 'space-between', alignItems: { sm: 'center' } }}>
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>Delete organization</Typography>
                <Typography variant="body2" color="text.secondary">Deletes all data sources, endpoints, keys and members. Endpoints stop working.</Typography>
              </Box>
              <Button variant="contained" color="error" onClick={() => setConfirm('delete')} sx={{ flexShrink: 0 }}>Delete</Button>
            </Stack>
          </>
        )}
      </Paper>

      <ConfirmDialog
        open={confirm === 'leave'}
        title={`Leave ${org.name}?`}
        confirmLabel="Leave organization"
        loading={leave.isPending}
        error={leave.error}
        onClose={() => { setConfirm(null); leave.reset(); }}
        onConfirm={() => leave.mutate(undefined, { onSuccess: () => exit(`You left ${org.name}`) })}
      >
        You will no longer see its endpoints or data sources.
      </ConfirmDialog>
      <ConfirmDialog
        open={confirm === 'delete'}
        title={`Delete ${org.name}?`}
        confirmLabel="Delete organization"
        confirmText={org.name}
        loading={del.isPending}
        error={del.error}
        onClose={() => setConfirm(null)}
        onConfirm={() => del.mutate(undefined, { onSuccess: () => exit(`${org.name} deleted`) })}
      >
        This permanently deletes everything in the organization. Apps using its endpoints will start failing. This cannot be undone.
      </ConfirmDialog>
    </Stack>
  );
}

function PreferencesTab() {
  const { preference, setPreference } = useThemeMode();
  const reset = useResetDemo();
  const [confirm, setConfirm] = useState(false);
  return (
    <Stack spacing={2} sx={{ maxWidth: 640 }}>
      <Section title="Theme">
        <RadioGroup value={preference} onChange={(e) => setPreference(e.target.value)}>
          <FormControlLabel value="system" control={<Radio />} label={<Typography variant="body2">Match my system</Typography>} />
          <FormControlLabel value="light" control={<Radio />} label={<Typography variant="body2">Light</Typography>} />
          <FormControlLabel value="dark" control={<Radio />} label={<Typography variant="body2">Dark</Typography>} />
        </RadioGroup>
      </Section>
      <Section title="Demo data" description="All data in this demo is stored in your browser. Resetting restores the sample organizations and accounts and signs you out.">
        <Button variant="outlined" onClick={() => setConfirm(true)}>Reset demo data</Button>
      </Section>
      <ConfirmDialog
        open={confirm}
        title="Reset demo data?"
        confirmLabel="Reset and sign out"
        loading={reset.isPending}
        onClose={() => setConfirm(false)}
        onConfirm={() => reset.mutate()}
      >
        Accounts, organizations and endpoints you created will be removed.
      </ConfirmDialog>
    </Stack>
  );
}

export default function SettingsPage() {
  const [tab, setTab] = useState(0);
  return (
    <>
      <PageHeader title="Settings" />
      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2.5 }}>
        <Tab label="Profile" />
        <Tab label="Organization" />
        <Tab label="Preferences" />
      </Tabs>
      {tab === 0 && <ProfileTab />}
      {tab === 1 && <OrganizationTab />}
      {tab === 2 && <PreferencesTab />}
    </>
  );
}
