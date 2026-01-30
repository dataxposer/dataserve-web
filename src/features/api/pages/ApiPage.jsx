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
  IconButton,
  Tooltip,
} from '@mui/material';
import DashboardLayout from '../../dashboard/pages/DashboardLayout';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import SortIcon from '@mui/icons-material/Sort';
import FilterListIcon from '@mui/icons-material/FilterList';
import RefreshIcon from '@mui/icons-material/Refresh';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import LinkIcon from '@mui/icons-material/Link';
import BarChartIcon from '@mui/icons-material/BarChart';
import TimelineIcon from '@mui/icons-material/Timeline';
import SettingsIcon from '@mui/icons-material/Settings';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import { useState } from 'react';
import { useThemeMode } from '../../../theme/ThemeModeContext';
import { getPrimaryColor, getGradient } from '../../../theme/tokens';
import AddAPIDialog from '../components/AddApiDialog';
import APICard from '../components/ApiCard';
import { useNavigate } from 'react-router-dom';

// Mock data for APIs
const mockAPIs = [
  {
    id: 1,
    name: 'User Management API',
    description: 'Handle user registration, authentication, and profile management',
    url: '/api/v1/users',
    method: 'REST',
    category: 'Authentication',
    status: 'active',
    requests: 12543,
    successRate: 99.8,
    avgResponseTime: '45ms',
    lastUsed: '2 minutes ago',
    createdAt: '2024-01-15',
  },
  {
    id: 2,
    name: 'Product Catalog',
    description: 'CRUD operations for product inventory and details',
    url: '/api/v1/products',
    method: 'REST',
    category: 'E-commerce',
    status: 'active',
    requests: 8921,
    successRate: 99.5,
    avgResponseTime: '62ms',
    lastUsed: '5 minutes ago',
    createdAt: '2024-01-10',
  },
  {
    id: 3,
    name: 'Payment Gateway',
    description: 'Process payments and handle transaction workflows',
    url: '/api/v1/payments',
    method: 'REST',
    category: 'Payment',
    status: 'inactive',
    requests: 15432,
    successRate: 99.9,
    avgResponseTime: '120ms',
    lastUsed: '1 hour ago',
    createdAt: '2024-01-05',
  },
  {
    id: 4,
    name: 'Analytics Events',
    description: 'Collect and process user analytics data',
    url: '/api/v1/analytics',
    method: 'GraphQL',
    category: 'Analytics',
    status: 'active',
    requests: 23456,
    successRate: 99.7,
    avgResponseTime: '85ms',
    lastUsed: 'Just now',
    createdAt: '2024-01-20',
  },
  {
    id: 5,
    name: 'Notification Service',
    description: 'Send email, push, and SMS notifications',
    url: '/api/v1/notifications',
    method: 'REST',
    category: 'Communication',
    status: 'active',
    requests: 6543,
    successRate: 99.2,
    avgResponseTime: '75ms',
    lastUsed: '10 minutes ago',
    createdAt: '2024-01-12',
  },
  {
    id: 6,
    name: 'File Upload Service',
    description: 'Handle file uploads, storage, and retrieval',
    url: '/api/v1/files',
    method: 'REST',
    category: 'Storage',
    status: 'inactive',
    requests: 3210,
    successRate: 98.5,
    avgResponseTime: '150ms',
    lastUsed: '2 days ago',
    createdAt: '2024-01-08',
  },
  {
    id: 7,
    name: 'Real-time Chat',
    description: 'WebSocket-based real-time messaging',
    url: '/api/v1/chat',
    method: 'WebSocket',
    category: 'Communication',
    status: 'active',
    requests: 54321,
    successRate: 99.6,
    avgResponseTime: '28ms',
    lastUsed: 'Just now',
    createdAt: '2024-01-18',
  },
  {
    id: 8,
    name: 'Search Engine',
    description: 'Full-text search across all data',
    url: '/api/v1/search',
    method: 'REST',
    category: 'Search',
    status: 'active',
    requests: 18765,
    successRate: 99.4,
    avgResponseTime: '95ms',
    lastUsed: '3 minutes ago',
    createdAt: '2024-01-14',
  },
];

export default function APIsPage() {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterMethod, setFilterMethod] = useState('all');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [apis, setApis] = useState(mockAPIs);
  const navigate = useNavigate();

  // Statistics
  const stats = [
    {
      title: 'Total APIs',
      value: apis.length.toString(),
      color: getPrimaryColor(500),
      icon: <LinkIcon />,
    },
    {
      title: 'Active APIs',
      value: apis.filter(api => api.status === 'active').length.toString(),
      color: '#10b981',
      icon: <BarChartIcon />,
    },
    {
      title: 'Total Requests',
      value: apis.reduce((sum, api) => sum + api.requests, 0).toLocaleString(),
      color: '#8b5cf6',
      icon: <TimelineIcon />,
    },
    {
      title: 'Avg Success Rate',
      value: `${(apis.reduce((sum, api) => sum + api.successRate, 0) / apis.length).toFixed(1)}%`,
      color: '#f59e0b',
      icon: <SettingsIcon />,
    },
  ];

  // Filter and sort APIs
  const filteredAPIs = apis
    .filter(api => {
      const matchesSearch = 
        api.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        api.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        api.url.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = filterStatus === 'all' || api.status === filterStatus;
      const matchesMethod = filterMethod === 'all' || api.method === filterMethod;
      return matchesSearch && matchesStatus && matchesMethod;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'name': return a.name.localeCompare(b.name);
        case 'requests': return b.requests - a.requests;
        case 'successRate': return b.successRate - a.successRate;
        case 'date': return new Date(b.createdAt) - new Date(a.createdAt);
        case 'responseTime': 
          const timeA = parseInt(a.avgResponseTime);
          const timeB = parseInt(b.avgResponseTime);
          return timeA - timeB;
        default: return 0;
      }
    });

  const handleAddAPI = (newAPI) => {
    const newId = Math.max(...apis.map(api => api.id)) + 1;
    setApis([
      ...apis,
      {
        id: newId,
        ...newAPI,
        status: 'active',
        requests: 0,
        successRate: 100,
        avgResponseTime: '0ms',
        lastUsed: 'Never',
        createdAt: new Date().toISOString().split('T')[0],
      },
    ]);
  };

  const handleEditAPI = (id) => {
    console.log('Edit API:', id);
    // Implement edit functionality
  };

  const handleDeleteAPI = (id) => {
    if (window.confirm('Are you sure you want to delete this API?')) {
      setApis(apis.filter(api => api.id !== id));
    }
  };

  const handleRefreshAPI = (id) => {
    console.log('Refresh API stats:', id);
    // Implement refresh functionality
  };

  const handleCopyURL = (url) => {
    navigator.clipboard.writeText(url);
    // Show snackbar notification
    console.log('URL copied:', url);
  };

  return (
    <DashboardLayout title="APIs">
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
                API Management
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  color: isDark ? '#a0aec0' : '#64748b',
                }}
              >
                Monitor and manage all your API endpoints
              </Typography>
            </Box>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => navigate('/dashboard/apis/create')}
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
              Add New API
            </Button>
          </Stack>

          {/* Stats */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            {stats.map((stat, index) => (
              <Grid size={{xs: 12, sm: 3}} key={index}>
                <Paper
                  sx={{
                    p: 3,
                    borderRadius: '16px',
                    background: isDark
                      ? 'linear-gradient(180deg, #112240 0%, #0a1929 100%)'
                      : 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)',
                    border: `1px solid ${alpha(isDark ? '#2d3748' : '#e2e8f0', 0.5)}`,
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 2,
                  }}
                >
                  <Box
                    sx={{
                      p: 1.5,
                      borderRadius: '12px',
                      background: alpha(stat.color, 0.1),
                      color: stat.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {stat.icon}
                  </Box>
                  <Box>
                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: 800,
                        color: stat.color,
                        mb: 0.5,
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
                  </Box>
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
                placeholder="Search APIs by name, description, or URL..."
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
              <FormControl sx={{ minWidth: 150 }}>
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
                  <MenuItem value="requests">Requests</MenuItem>
                  <MenuItem value="successRate">Success Rate</MenuItem>
                  <MenuItem value="responseTime">Response Time</MenuItem>
                  <MenuItem value="date">Date Created</MenuItem>
                </Select>
              </FormControl>

              {/* Filter by Status */}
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
                  <MenuItem value="active">Active</MenuItem>
                  <MenuItem value="inactive">Inactive</MenuItem>
                </Select>
              </FormControl>

              {/* Filter by Method */}
              <FormControl sx={{ minWidth: 120 }}>
                <InputLabel>Method</InputLabel>
                <Select
                  value={filterMethod}
                  onChange={(e) => setFilterMethod(e.target.value)}
                  label="Method"
                  sx={{
                    borderRadius: '12px',
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '12px',
                      background: isDark ? alpha('#ffffff', 0.05) : '#ffffff',
                    },
                  }}
                >
                  <MenuItem value="all">All Methods</MenuItem>
                  <MenuItem value="REST">REST</MenuItem>
                  <MenuItem value="GraphQL">GraphQL</MenuItem>
                  <MenuItem value="WebSocket">WebSocket</MenuItem>
                </Select>
              </FormControl>
            </Stack>
          </Paper>

          {/* API Cards */}
          {filteredAPIs.length > 0 ? (
            <Grid container spacing={3}>
              {filteredAPIs.map((api) => (
                <Grid size={{xs: 12, sm: 6, lg: 4}} key={api.id}>
                  <APICard
                    api={api}
                    onEdit={handleEditAPI}
                    onDelete={handleDeleteAPI}
                    onRefresh={handleRefreshAPI}
                    onCopyURL={handleCopyURL}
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
              <LinkIcon sx={{ fontSize: 64, color: getPrimaryColor(500), mb: 2, opacity: 0.5 }} />
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 600,
                  color: isDark ? '#ffffff' : getPrimaryColor(900),
                  mb: 1,
                }}
              >
                No APIs found
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  color: isDark ? '#a0aec0' : '#64748b',
                  mb: 3,
                }}
              >
                {searchQuery ? 'Try a different search term' : 'Add your first API endpoint to get started'}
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
                Add API
              </Button>
            </Paper>
          )}
        </Container>
      </Box>

      {/* Add API Dialog */}
      <AddAPIDialog
        open={showAddDialog}
        onClose={() => setShowAddDialog(false)}
        onSave={handleAddAPI}
      />
    </DashboardLayout>
  );
}