import { useMemo, useState } from 'react';
import { Alert, Box, InputAdornment, Paper, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { useActivity } from '../api/hooks';
import { useSession } from '../app/contexts';
import { ErrorState, Loading, PageHeader, UserAvatar } from '../components/common';
import { formatDateTime, timeAgo } from '../lib/format';

export default function ActivityPage() {
  const { can } = useSession();
  const allowed = can('activity.view');
  const activity = useActivity({ enabled: allowed });
  const [query, setQuery] = useState('');
  const rows = useMemo(
    () => (activity.data ?? []).filter((a) => `${a.userName} ${a.action} ${a.target}`.toLowerCase().includes(query.toLowerCase())),
    [activity.data, query],
  );

  if (!allowed) return <><PageHeader title="Activity" /><Alert severity="info">Only owners and admins can view the activity log.</Alert></>;

  return (
    <>
      <PageHeader title="Activity" description="A record of changes made in this organization: connections, endpoints, keys and membership." />
      <TextField
        placeholder="Search activity"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        sx={{ maxWidth: 360, mb: 2 }}
        slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 18 }} /></InputAdornment> } }}
      />
      {activity.isPending && <Loading />}
      {activity.error && <ErrorState error={activity.error} />}
      {activity.data && (
        <Paper variant="outlined" sx={{ overflowX: 'auto' }}>
          <Table>
            <TableHead><TableRow><TableCell>Event</TableCell><TableCell sx={{ width: 180 }}>When</TableCell></TableRow></TableHead>
            <TableBody>
              {rows.map((a) => (
                <TableRow key={a.id}>
                  <TableCell>
                    <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                      <UserAvatar name={a.userName} size={26} />
                      <Typography variant="body2"><b>{a.userName}</b> {a.action} <Box component="span" sx={{ color: 'text.secondary' }}>{a.target}</Box></Typography>
                    </Stack>
                  </TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap' }} title={formatDateTime(a.createdAt)}>{timeAgo(a.createdAt)}</TableCell>
                </TableRow>
              ))}
              {rows.length === 0 && <TableRow><TableCell colSpan={2} sx={{ color: 'text.secondary', textAlign: 'center', py: 4 }}>No matching events.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </Paper>
      )}
    </>
  );
}
