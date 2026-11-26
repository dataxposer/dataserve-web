import { useMemo, useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { Box, Button, InputAdornment, MenuItem, Paper, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Tooltip, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import ApiOutlinedIcon from '@mui/icons-material/ApiOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import PublicIcon from '@mui/icons-material/Public';
import { useEndpoints } from '../../api/hooks';
import { useSession } from '../../app/contexts';
import { EmptyState, ErrorState, Loading, MethodBadge, Mono, PageHeader, StatusDot } from '../../components/common';
import { Term } from '../../components/Term';
import { formatNumber, timeAgo } from '../../lib/format';

export function AccessLabel({ access }) {
  return access === 'public' ? (
    <Tooltip title="No API key needed"><Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', display: 'inline-flex', color: 'warning.main' }}><PublicIcon sx={{ fontSize: 15 }} /><Typography variant="body2">Public</Typography></Stack></Tooltip>
  ) : (
    <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', display: 'inline-flex' }}><LockOutlinedIcon sx={{ fontSize: 15, color: 'text.secondary' }} /><Typography variant="body2">API key</Typography></Stack>
  );
}

export default function EndpointsPage() {
  const { can } = useSession();
  const endpoints = useEndpoints();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const navigate = useNavigate();

  const rows = useMemo(
    () => (endpoints.data ?? []).filter((e) =>
      (status === 'all' || e.status === status) && `${e.name} ${e.path} ${e.table} ${e.dataSourceName}`.toLowerCase().includes(query.toLowerCase())),
    [endpoints.data, query, status],
  );

  return (
    <>
      <PageHeader
        title="Endpoints"
        description={<>Each <Term k="endpoint">endpoint</Term> is a read-only URL that returns rows from one of your tables as JSON.</>}
        actions={can('endpoints.manage') && <Button variant="contained" startIcon={<AddIcon />} component={RouterLink} to="/app/endpoints/new">New endpoint</Button>}
      />
      {endpoints.isPending && <Loading />}
      {endpoints.error && <ErrorState error={endpoints.error} onRetry={endpoints.refetch} />}
      {endpoints.data?.length === 0 && (
        <EmptyState
          icon={<ApiOutlinedIcon />}
          title="No endpoints yet"
          description="Choose a table, pick the fields to expose and DataServe generates the query and the URL."
          action={can('endpoints.manage') && <Button variant="contained" component={RouterLink} to="/app/endpoints/new">Create your first endpoint</Button>}
        />
      )}
      {endpoints.data?.length > 0 && (
        <>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 2 }}>
            <TextField
              placeholder="Search by name, path or table"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              sx={{ maxWidth: { sm: 360 } }}
              slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 18 }} /></InputAdornment> } }}
            />
            <TextField select value={status} onChange={(e) => setStatus(e.target.value)} sx={{ width: { sm: 160 } }} slotProps={{ htmlInput: { 'aria-label': 'Status filter' } }}>
              <MenuItem value="all">All statuses</MenuItem>
              <MenuItem value="active">Active</MenuItem>
              <MenuItem value="disabled">Disabled</MenuItem>
            </TextField>
          </Stack>
          <Paper variant="outlined" sx={{ overflowX: 'auto' }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Endpoint</TableCell>
                  <TableCell>Reads from</TableCell>
                  <TableCell>Access</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Requests</TableCell>
                  <TableCell>Updated</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((e) => (
                  <TableRow key={e.id} hover sx={{ cursor: 'pointer' }} onClick={() => navigate(`/app/endpoints/${e.id}`)}>
                    <TableCell>
                      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}><MethodBadge /><Mono sx={{ fontWeight: 500 }}>{e.path}</Mono></Stack>
                      <Typography variant="caption">{e.name}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{e.dataSourceName}</Typography>
                      <Mono sx={{ color: 'text.secondary', fontSize: '0.75rem' }}>{e.table}{e.join ? ` + ${e.join.table}` : ''}</Mono>
                    </TableCell>
                    <TableCell><AccessLabel access={e.access} /></TableCell>
                    <TableCell>{e.status === 'active' ? <StatusDot label="Active" /> : <StatusDot color="warning" label="Disabled" />}</TableCell>
                    <TableCell align="right">{formatNumber(e.calls)}</TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap', color: 'text.secondary' }}>{timeAgo(e.updatedAt)}</TableCell>
                  </TableRow>
                ))}
                {rows.length === 0 && (
                  <TableRow><TableCell colSpan={6}><Box sx={{ py: 3, textAlign: 'center', color: 'text.secondary' }}>No endpoints match your search.</Box></TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </Paper>
        </>
      )}
    </>
  );
}
