import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Button, Paper, Table, TableBody, TableCell, TableHead, TableRow, Typography, Tooltip } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import StorageOutlinedIcon from '@mui/icons-material/StorageOutlined';
import { useDataSources } from '../../api/hooks';
import { useSession } from '../../app/contexts';
import { EmptyState, ErrorState, Loading, Mono, PageHeader, StatusDot } from '../../components/common';
import { Term } from '../../components/Term';
import { dbLabel, timeAgo } from '../../lib/format';
import ConnectionDialog from './ConnectionDialog';
import { useToast } from '../../app/contexts';

export default function DataSourcesPage() {
  const { can } = useSession();
  const sources = useDataSources();
  const [adding, setAdding] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();
  const canManage = can('datasources.manage');

  const addButton = canManage ? (
    <Button variant="contained" startIcon={<AddIcon />} onClick={() => setAdding(true)}>Add data source</Button>
  ) : (
    <Tooltip title="Only owners and admins can connect databases."><span><Button variant="contained" startIcon={<AddIcon />} disabled>Add data source</Button></span></Tooltip>
  );

  return (
    <>
      <PageHeader
        title="Data sources"
        description={<>Databases DataServe can read from. After connecting, DataServe runs a <Term k="introspection">schema sync</Term> to list tables and columns.</>}
        actions={addButton}
      />
      {sources.isPending && <Loading />}
      {sources.error && <ErrorState error={sources.error} onRetry={sources.refetch} />}
      {sources.data?.length === 0 && (
        <EmptyState
          icon={<StorageOutlinedIcon />}
          title="No data sources yet"
          description="Connect PostgreSQL, MySQL, MariaDB or SQL Server. You can create endpoints as soon as the schema is synced."
          action={canManage && <Button variant="contained" onClick={() => setAdding(true)}>Connect a database</Button>}
        />
      )}
      {sources.data?.length > 0 && (
        <Paper variant="outlined" sx={{ overflowX: 'auto' }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Connection</TableCell>
                <TableCell align="right">Tables</TableCell>
                <TableCell align="right">Endpoints</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Last synced</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {sources.data.map((ds) => (
                <TableRow key={ds.id} hover sx={{ cursor: 'pointer' }} onClick={() => navigate(`/app/sources/${ds.id}`)}>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{ds.name}</Typography>
                    <Typography variant="caption">{dbLabel(ds.type)}</Typography>
                  </TableCell>
                  <TableCell><Mono sx={{ color: 'text.secondary' }}>{ds.host}/{ds.database}</Mono></TableCell>
                  <TableCell align="right">{ds.tables.length}</TableCell>
                  <TableCell align="right">{ds.endpointCount}</TableCell>
                  <TableCell>
                    {ds.status === 'connected' ? <StatusDot label="Connected" /> : (
                      <Tooltip title={ds.statusMessage}><Box component="span"><StatusDot color="error" label="Unreachable" /></Box></Tooltip>
                    )}
                  </TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap', color: 'text.secondary' }}>{timeAgo(ds.lastSyncedAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      )}
      {adding && (
        <ConnectionDialog
          open
          onClose={() => setAdding(false)}
          onSaved={(ds) => {
            toast(`Connected ${ds.name}. Found ${ds.tables.length} tables.`);
            navigate(`/app/sources/${ds.id}`);
          }}
        />
      )}
    </>
  );
}
