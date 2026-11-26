import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { Box, Button, Grid, Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography, Divider, Alert } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import AddIcon from '@mui/icons-material/Add';
import { useSession } from '../app/contexts';
import { useActivity, useOverview } from '../api/hooks';
import { PageHeader, StatCard, Loading, ErrorState, MethodBadge, Mono, StatusDot, Section } from '../components/common';
import { Term } from '../components/Term';
import { formatNumber, timeAgo } from '../lib/format';
import { ROLE_INFO } from '../lib/permissions';

function GettingStarted({ stats }) {
  const { can } = useSession();
  const steps = [
    { done: stats.dataSources > 0, title: 'Connect a database', body: <>Add a <Term k="dataSource">data source</Term> so DataServe can read its tables.</>, to: '/app/sources', cta: 'Add data source', perm: 'datasources.manage' },
    { done: stats.endpoints > 0, title: 'Create an endpoint', body: <>Pick a table and fields to publish as a JSON <Term k="endpoint">endpoint</Term>.</>, to: '/app/endpoints/new', cta: 'New endpoint', perm: 'endpoints.manage' },
    { done: stats.activeKeys > 0, title: 'Create an API key', body: <>Apps send an <Term k="apiKey">API key</Term> to call protected endpoints.</>, to: '/app/keys', cta: 'Create key', perm: 'apikeys.manage' },
    { done: stats.members > 1, title: 'Invite your team', body: 'Give teammates a role that matches what they need to do.', to: '/app/members', cta: 'Invite', perm: 'members.manage' },
  ];
  const remaining = steps.filter((s) => !s.done).length;
  if (!remaining) return null;
  return (
    <Section title="Get started" description={`${steps.length - remaining} of ${steps.length} done`} sx={{ mb: 3 }} padding={0}>
      {steps.map((s, i) => (
        <Box key={s.title}>
          {i > 0 && <Divider />}
          <Stack direction="row" spacing={1.5} sx={{ px: 2.5, py: 1.5, alignItems: 'center' }}>
            {s.done ? <CheckCircleIcon color="success" sx={{ fontSize: 20 }} /> : <RadioButtonUncheckedIcon sx={{ fontSize: 20, color: 'text.disabled' }} />}
            <Box sx={{ flex: 1 }}>
              <Typography variant="body2" sx={{ fontWeight: 600, textDecoration: s.done ? 'line-through' : 'none', color: s.done ? 'text.secondary' : 'text.primary' }}>{s.title}</Typography>
              {!s.done && <Typography variant="body2" color="text.secondary">{s.body}</Typography>}
            </Box>
            {!s.done && can(s.perm) && <Button component={RouterLink} to={s.to} size="small" variant="outlined">{s.cta}</Button>}
          </Stack>
        </Box>
      ))}
    </Section>
  );
}

export default function OverviewPage() {
  const { org, role, can, invitations } = useSession();
  const overview = useOverview();
  const activity = useActivity({ enabled: can('activity.view') });
  const navigate = useNavigate();

  if (overview.isPending) return <Loading />;
  if (overview.error) return <ErrorState error={overview.error} onRetry={overview.refetch} />;
  const s = overview.data;

  return (
    <>
      <PageHeader
        title={org.name}
        description={`You are ${role === 'admin' || role === 'owner' ? 'an' : 'a'} ${ROLE_INFO[role].label.toLowerCase()} here. ${ROLE_INFO[role].description}`}
        actions={can('endpoints.manage') && (
          <Button variant="contained" startIcon={<AddIcon />} component={RouterLink} to="/app/endpoints/new">New endpoint</Button>
        )}
      />

      {invitations.length > 0 && (
        <Alert severity="info" sx={{ mb: 3 }} action={<Button size="small" component={RouterLink} to="/welcome">View</Button>}>
          You have {invitations.length} pending invitation{invitations.length > 1 ? 's' : ''} to join another organization.
        </Alert>
      )}

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 6, md: 3 }}><StatCard label="Data sources" value={s.dataSources} to="/app/sources" /></Grid>
        <Grid size={{ xs: 6, md: 3 }}><StatCard label="Endpoints" value={s.endpoints} hint={`${s.activeEndpoints} active`} to="/app/endpoints" /></Grid>
        <Grid size={{ xs: 6, md: 3 }}><StatCard label="Requests served" value={formatNumber(s.totalCalls)} hint="All time" /></Grid>
        <Grid size={{ xs: 6, md: 3 }}><StatCard label="Members" value={s.members} hint={s.pendingInvitations ? `${s.pendingInvitations} invited` : undefined} to="/app/members" /></Grid>
      </Grid>

      <GettingStarted stats={s} />

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, lg: can('activity.view') ? 7 : 12 }}>
          <Section title="Most used endpoints" padding={0} actions={<Button size="small" component={RouterLink} to="/app/endpoints">View all</Button>}>
            {s.topEndpoints.length === 0 ? (
              <Typography variant="body2" color="text.secondary" sx={{ px: 2.5, pb: 2.5 }}>No endpoints yet.</Typography>
            ) : (
              <Box sx={{ overflowX: 'auto' }}>
                <Table size="small">
                  <TableHead>
                    <TableRow><TableCell>Endpoint</TableCell><TableCell>Status</TableCell><TableCell align="right">Requests</TableCell></TableRow>
                  </TableHead>
                  <TableBody>
                    {s.topEndpoints.map((e) => (
                      <TableRow key={e.id} hover sx={{ cursor: 'pointer' }} onClick={() => navigate(`/app/endpoints/${e.id}`)}>
                        <TableCell>
                          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}><MethodBadge /><Mono>{e.path}</Mono></Stack>
                          <Typography variant="caption">{e.name}</Typography>
                        </TableCell>
                        <TableCell>{e.status === 'active' ? <StatusDot label="Active" /> : <StatusDot color="warning" label="Disabled" />}</TableCell>
                        <TableCell align="right">{formatNumber(e.calls)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
            )}
          </Section>
        </Grid>
        {can('activity.view') && (
          <Grid size={{ xs: 12, lg: 5 }}>
            <Section title="Recent activity" padding={0} actions={<Button size="small" component={RouterLink} to="/app/activity">View all</Button>}>
              <Box sx={{ px: 2.5, pb: 1.5 }}>
                {(activity.data ?? []).slice(0, 7).map((a) => (
                  <Box key={a.id} sx={{ py: 1, borderTop: 1, borderColor: 'divider', '&:first-of-type': { borderTop: 0 } }}>
                    <Typography variant="body2"><b>{a.userName}</b> {a.action} <Box component="span" sx={{ color: 'text.secondary' }}>{a.target}</Box></Typography>
                    <Typography variant="caption">{timeAgo(a.createdAt)}</Typography>
                  </Box>
                ))}
                {activity.isPending && <Loading height={120} />}
              </Box>
            </Section>
          </Grid>
        )}
      </Grid>
    </>
  );
}
