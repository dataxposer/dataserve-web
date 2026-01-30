import {
  Box,
  Container,
  Typography,
  Button,
  Stack,
  Grid,
  Paper,
  TextField,
  InputAdornment,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Chip,
  alpha,
} from '@mui/material';
import DashboardLayout from '../../dashboard/pages/DashboardLayout';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import SortIcon from '@mui/icons-material/Sort';
import FilterListIcon from '@mui/icons-material/FilterList';
import { useState } from 'react';
import { useThemeMode } from '../../../theme/ThemeModeContext';
import { getPrimaryColor, getGradient } from '../../../theme/tokens';
import { useNavigate } from 'react-router-dom';
import AddDataSourceDialog from '../components/AddDataSourceDialog';
import DataSourceCard from '../components/DataSourcesCard';

// Mock data for data sources
const mockDataSources = [
  {
    id: 1,
    name: 'Production DB',
    type: 'postgresql',
    host: 'localhost',
    port: 5432,
    database: 'production',
    username: 'admin',
    status: 'connected',
    lastChecked: '2 minutes ago',
    apiCount: 12,
    tables: 45,
  },
  {
    id: 2,
    name: 'Analytics Warehouse',
    type: 'mysql',
    host: 'analytics.company.com',
    port: 3306,
    database: 'analytics',
    username: 'analytics_user',
    status: 'connected',
    lastChecked: '5 minutes ago',
    apiCount: 8,
    tables: 32,
  },
  {
    id: 3,
    name: 'Customer Data',
    type: 'sqlserver',
    host: 'sqlserver.internal',
    port: 1433,
    database: 'customers',
    username: 'api_user',
    status: 'disconnected',
    lastChecked: '1 hour ago',
    apiCount: 5,
    tables: 18,
  },
  {
    id: 4,
    name: 'Logs Database',
    type: 'sqlite',
    host: 'local',
    port: null,
    database: '/data/logs.db',
    username: '',
    status: 'connected',
    lastChecked: 'Just now',
    apiCount: 3,
    tables: 12,
  },
  {
    id: 5,
    name: 'Legacy System',
    type: 'oracle',
    host: 'oracle-legacy.company.com',
    port: 1521,
    database: 'XE',
    username: 'system',
    status: 'connected',
    lastChecked: '10 minutes ago',
    apiCount: 7,
    tables: 28,
  },
];



export default function DataSourcesPage() {
  const { mode } = useThemeMode();
  const navigate = useNavigate();
  const isDark = mode === 'dark';
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [dataSources, setDataSources] = useState(mockDataSources);

  // Statistics
  const stats = [
    {
      title: 'Total Connections',
      value: dataSources.length.toString(),
      color: getPrimaryColor(500),
    },
    {
      title: 'Connected',
      value: dataSources.filter(ds => ds.status === 'connected').length.toString(),
      color: '#10b981',
    },
    {
      title: 'Total APIs',
      value: dataSources.reduce((sum, ds) => sum + ds.apiCount, 0).toString(),
      color: '#8b5cf6',
    },
    {
      title: 'Total Tables',
      value: dataSources.reduce((sum, ds) => sum + ds.tables, 0).toString(),
      color: '#f59e0b',
    },
  ];

  // Filter and sort data sources
  const filteredDataSources = dataSources
    .filter(source => {
      const matchesSearch = source.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           source.host.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = filterStatus === 'all' || source.status === filterStatus;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'name': return a.name.localeCompare(b.name);
        case 'status': return a.status.localeCompare(b.status);
        case 'apiCount': return b.apiCount - a.apiCount;
        case 'date': return new Date(b.lastChecked) - new Date(a.lastChecked);
        default: return 0;
      }
    });

  const handleAddDataSource = (newSource) => {
    const newId = Math.max(...dataSources.map(ds => ds.id)) + 1;
    setDataSources([
      ...dataSources,
      {
        id: newId,
        ...newSource,
        status: 'connected',
        lastChecked: 'Just now',
        apiCount: 0,
        tables: 0,
      },
    ]);
  };

  const handleEditDataSource = (id) => {
    console.log('Edit data source:', id);
    // Implement edit functionality
  };

  const handleDeleteDataSource = (id) => {
    if (window.confirm('Are you sure you want to delete this data source?')) {
      setDataSources(dataSources.filter(ds => ds.id !== id));
    }
  };

  const handleTestConnection = (id) => {
    console.log('Test connection:', id);
    // Implement test connection functionality
  };

  return (
    <DashboardLayout title="Data Sources">
      <Box sx={{ width: '100%', maxWidth: '100%', overflowX: 'hidden' }}>
        <Container maxWidth="xl" sx={{ width: '100%' }}>
          {/* Header */}
          <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={2} sx={{ mb: 4 }}>
            <Box>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 800,
                  color: isDark ? '#ffffff' : getPrimaryColor(900),
                  mb: 1,
                  fontSize: { xs: '1.75rem', sm: '2.25rem' },
                }}
              >
                Data Sources
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  color: isDark ? '#a0aec0' : '#64748b',
                }}
              >
                Manage your database connections and monitor their status
              </Typography>
            </Box>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setShowAddDialog(true)}
              sx={{
                px: 3,
                py: 1.2,
                borderRadius: '12px',
                background: getGradient('accent'),
                color: '#ffffff',
                fontWeight: 600,
                '&:hover': {
                  background: 'linear-gradient(135deg, #4db5ff 0%, #0077e6 100%)',
                },
              }}
            >
              Add Data Source
            </Button>
          </Stack>

          {/* Stats */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            {stats.map((stat, index) => (
              <Grid size={{xs: 12, sm: 3}}  key={index}>
                <Paper
                  sx={{
                    p: 3,
                    borderRadius: '16px',
                    background: isDark
                      ? 'linear-gradient(180deg, #112240 0%, #0a1929 100%)'
                      : 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)',
                    border: `1px solid ${alpha(isDark ? '#2d3748' : '#e2e8f0', 0.5)}`,
                  }}
                >
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 800,
                      color: stat.color,
                      mb: 1,
                    }}
                  >
                    {stat.value}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      color: isDark ? '#a0aec0' : '#64748b',
                      fontWeight: 500,
                    }}
                  >
                    {stat.title}
                  </Typography>
                  {stat.change && (
                    <Chip
                      label={stat.change}
                      size="small"
                      sx={{
                        mt: 1,
                        background: alpha('#10b981', 0.2),
                        color: '#10b981',
                        fontWeight: 600,
                        fontSize: '0.75rem',
                      }}
                    />
                  )}
                </Paper>
              </Grid>
            ))}
          </Grid>

          {/* Filters and Search */}
          <Paper
            sx={{
              p: 3,
              mb: 4,
              borderRadius: '16px',
              background: isDark
                ? 'linear-gradient(180deg, #112240 0%, #0a1929 100%)'
                : 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)',
              border: `1px solid ${alpha(isDark ? '#2d3748' : '#e2e8f0', 0.5)}`,
            }}
          >
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
              {/* Search */}
              <TextField
                fullWidth
                placeholder="Search data sources..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ color: getPrimaryColor(500) }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  flex: 1,
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '12px',
                    background: isDark ? alpha('#ffffff', 0.05) : '#ffffff',
                    borderColor: isDark ? '#2d3748' : '#e2e8f0',
                    '&:hover': {
                      borderColor: getPrimaryColor(500),
                    },
                  },
                }}
              />

              {/* Sort */}
              <FormControl sx={{ minWidth: 120 }}>
                <InputLabel>Sort by</InputLabel>
                <Select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  label="Sort by"
                  startAdornment={
                    <InputAdornment position="start">
                      <SortIcon sx={{ color: getPrimaryColor(500), mr: 1 }} />
                    </InputAdornment>
                  }
                  sx={{
                    borderRadius: '12px',
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '12px',
                      background: isDark ? alpha('#ffffff', 0.05) : '#ffffff',
                    },
                  }}
                >
                  <MenuItem value="name">Name</MenuItem>
                  <MenuItem value="status">Status</MenuItem>
                  <MenuItem value="apiCount">API Count</MenuItem>
                  <MenuItem value="date">Last Checked</MenuItem>
                </Select>
              </FormControl>

              {/* Filter */}
              <FormControl sx={{ minWidth: 120 }}>
                <InputLabel>Status</InputLabel>
                <Select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  label="Status"
                  startAdornment={
                    <InputAdornment position="start">
                      <FilterListIcon sx={{ color: getPrimaryColor(500), mr: 1 }} />
                    </InputAdornment>
                  }
                  sx={{
                    borderRadius: '12px',
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '12px',
                      background: isDark ? alpha('#ffffff', 0.05) : '#ffffff',
                    },
                  }}
                >
                  <MenuItem value="all">All Status</MenuItem>
                  <MenuItem value="connected">Connected</MenuItem>
                  <MenuItem value="disconnected">Disconnected</MenuItem>
                </Select>
              </FormControl>
            </Stack>
          </Paper>

          {/* Data Source Cards */}
          {filteredDataSources.length > 0 ? (
            <Grid container spacing={3}>
              {filteredDataSources.map((source) => (
                <Grid size={{xs: 12, sm: 6, lg: 4}} key={source.id}>
                  <DataSourceCard
                    source={source}
                    onEdit={handleEditDataSource}
                    onDelete={handleDeleteDataSource}
                    onTest={handleTestConnection}
                  />
                </Grid>
              ))}
            </Grid>
          ) : (
            <Paper
              sx={{
                p: 8,
                borderRadius: '16px',
                background: isDark
                  ? 'linear-gradient(180deg, #112240 0%, #0a1929 100%)'
                  : 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)',
                border: `1px solid ${alpha(isDark ? '#2d3748' : '#e2e8f0', 0.5)}`,
                textAlign: 'center',
              }}
            >
              <StorageIcon sx={{ fontSize: 64, color: getPrimaryColor(500), mb: 2, opacity: 0.5 }} />
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 600,
                  color: isDark ? '#ffffff' : getPrimaryColor(900),
                  mb: 1,
                }}
              >
                No data sources found
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  color: isDark ? '#a0aec0' : '#64748b',
                  mb: 3,
                }}
              >
                {searchQuery ? 'Try a different search term' : 'Add your first data source to get started'}
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => setShowAddDialog(true)}
                sx={{
                  px: 3,
                  py: 1.2,
                  borderRadius: '12px',
                  background: getGradient('accent'),
                  color: '#ffffff',
                  fontWeight: 600,
                }}
              >
                Add Data Source
              </Button>
            </Paper>
          )}
        </Container>
      </Box>

      {/* Add Data Source Dialog */}
      <AddDataSourceDialog
        open={showAddDialog}
        onClose={() => setShowAddDialog(false)}
        onSave={handleAddDataSource}
      />
    </DashboardLayout>
  );
}