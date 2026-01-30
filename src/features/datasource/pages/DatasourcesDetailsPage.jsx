import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  Stack,
  Grid,
  Paper,
  Chip,
  IconButton,
  Button,
  Tabs,
  Tab,
  Divider,
  alpha,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
} from '@mui/material';
import DashboardLayout from '../../dashboard/pages/DashboardLayout';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EditIcon from '@mui/icons-material/Edit';
import RefreshIcon from '@mui/icons-material/Refresh';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import AddIcon from '@mui/icons-material/Add';
import TableChartIcon from '@mui/icons-material/TableChart';
import ApiIcon from '@mui/icons-material/Api';
import SchemaIcon from '@mui/icons-material/Schema';
import SettingsIcon from '@mui/icons-material/Settings';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import StorageIcon from '@mui/icons-material/Storage';
import ColumnIcon from '@mui/icons-material/ViewColumn';
import DescriptionIcon from '@mui/icons-material/Description';
import BusinessIcon from '@mui/icons-material/Business';
import CloseIcon from '@mui/icons-material/Close';
import { useThemeMode } from '../../../theme/ThemeModeContext';
import { getPrimaryColor, getGradient } from '../../../theme/tokens';

// Mock data - replace with API calls
const mockDataSource = {
  id: 1,
  name: 'Production Database',
  type: 'postgresql',
  host: 'db.company.com',
  port: 5432,
  database: 'production',
  username: 'api_user',
  status: 'connected',
  lastChecked: '2 minutes ago',
  connectionTime: '45ms',
  size: '45.2 GB',
  tables: 28,
  columns: 420,
  createdAt: '2024-01-15',
  updatedAt: '2024-01-24',
};

// Database schemas (like PostgreSQL schemas)
const mockSchemas = [
  { name: 'public', description: 'Default schema for user tables', tableCount: 28 },
  { name: 'auth', description: 'Authentication and authorization tables', tableCount: 5 },
  { name: 'analytics', description: 'Analytics and reporting data', tableCount: 12 },
  { name: 'audit', description: 'Audit logs and change tracking', tableCount: 3 },
];

const mockTables = [
  {
    id: 1,
    name: 'users',
    schema: 'public',
    businessName: 'Customers',
    description: 'Contains user profiles and authentication data',
    columns: 12,
    endpoints: 4,
    rowCount: 125000,
    size: '2.1 GB',
    columnsData: [
      { id: 1, name: 'id', type: 'serial', businessName: 'Customer ID', description: 'Unique identifier for each user', nullable: false },
      { id: 2, name: 'email', type: 'varchar(255)', businessName: 'Email Address', description: 'User email for login', nullable: false },
      { id: 3, name: 'first_name', type: 'varchar(100)', businessName: 'First Name', description: 'User first name', nullable: true },
      { id: 4, name: 'last_name', type: 'varchar(100)', businessName: 'Last Name', description: 'User last name', nullable: true },
      { id: 5, name: 'created_at', type: 'timestamp', businessName: 'Account Created', description: 'When user registered', nullable: false },
      { id: 6, name: 'updated_at', type: 'timestamp', businessName: 'Last Updated', description: 'When user was last updated', nullable: true },
      { id: 7, name: 'status', type: 'varchar(50)', businessName: 'Account Status', description: 'Current account status', nullable: false },
      { id: 8, name: 'phone', type: 'varchar(20)', businessName: 'Phone Number', description: 'Contact phone number', nullable: true },
      { id: 9, name: 'address', type: 'text', businessName: 'Address', description: 'Physical address', nullable: true },
      { id: 10, name: 'country', type: 'varchar(2)', businessName: 'Country Code', description: 'ISO country code', nullable: true },
      { id: 11, name: 'timezone', type: 'varchar(50)', businessName: 'Timezone', description: 'User timezone', nullable: true },
      { id: 12, name: 'preferences', type: 'jsonb', businessName: 'User Preferences', description: 'User settings and preferences', nullable: true },
    ],
  },
  {
    id: 2,
    name: 'orders',
    schema: 'public',
    businessName: 'Purchase Orders',
    description: 'Customer orders and transaction history',
    columns: 18,
    endpoints: 6,
    rowCount: 85000,
    size: '3.8 GB',
    columnsData: [
      { id: 1, name: 'order_id', type: 'uuid', businessName: 'Order Number', description: 'Unique order identifier', nullable: false },
      { id: 2, name: 'user_id', type: 'integer', businessName: 'Customer ID', description: 'Reference to customer', nullable: false },
      { id: 3, name: 'total_amount', type: 'decimal(10,2)', businessName: 'Order Total', description: 'Total order value', nullable: false },
      { id: 4, name: 'status', type: 'varchar(50)', businessName: 'Order Status', description: 'Current order status', nullable: false },
      { id: 5, name: 'created_at', type: 'timestamp', businessName: 'Order Date', description: 'When order was placed', nullable: false },
      { id: 6, name: 'updated_at', type: 'timestamp', businessName: 'Last Modified', description: 'When order was last updated', nullable: true },
      { id: 7, name: 'shipping_address', type: 'text', businessName: 'Shipping Address', description: 'Delivery address', nullable: true },
      { id: 8, name: 'billing_address', type: 'text', businessName: 'Billing Address', description: 'Billing address', nullable: true },
      { id: 9, name: 'payment_method', type: 'varchar(50)', businessName: 'Payment Method', description: 'Payment type used', nullable: true },
      { id: 10, name: 'payment_status', type: 'varchar(50)', businessName: 'Payment Status', description: 'Payment completion status', nullable: true },
      { id: 11, name: 'shipping_method', type: 'varchar(50)', businessName: 'Shipping Method', description: 'Delivery method', nullable: true },
      { id: 12, name: 'shipping_status', type: 'varchar(50)', businessName: 'Shipping Status', description: 'Delivery status', nullable: true },
      { id: 13, name: 'tracking_number', type: 'varchar(100)', businessName: 'Tracking Number', description: 'Package tracking ID', nullable: true },
      { id: 14, name: 'estimated_delivery', type: 'date', businessName: 'Estimated Delivery', description: 'Expected delivery date', nullable: true },
      { id: 15, name: 'actual_delivery', type: 'date', businessName: 'Actual Delivery', description: 'Actual delivery date', nullable: true },
      { id: 16, name: 'tax_amount', type: 'decimal(10,2)', businessName: 'Tax Amount', description: 'Tax applied to order', nullable: true },
      { id: 17, name: 'discount_amount', type: 'decimal(10,2)', businessName: 'Discount Amount', description: 'Discount applied', nullable: true },
      { id: 18, name: 'notes', type: 'text', businessName: 'Order Notes', description: 'Additional order information', nullable: true },
    ],
  },
];

const mockEndpoints = [
  { id: 1, path: '/api/v1/users', method: 'GET', table: 'users', calls: '12.5k', status: 'active' },
  { id: 2, path: '/api/v1/users/{id}', method: 'GET', table: 'users', calls: '8.2k', status: 'active' },
  { id: 3, path: '/api/v1/orders', method: 'POST', table: 'orders', calls: '5.7k', status: 'active' },
  { id: 4, path: '/api/v1/products', method: 'GET', table: 'products', calls: '15.3k', status: 'active' },
  { id: 5, path: '/api/v1/orders/recent', method: 'GET', table: 'orders', calls: '3.1k', status: 'inactive' },
];

const mockAgents = [
  { id: 1, name: 'Data Sync Agent', status: 'running', lastRun: '5 minutes ago', nextRun: 'in 55 minutes' },
  { id: 2, name: 'Backup Agent', status: 'idle', lastRun: '2 hours ago', nextRun: 'in 10 hours' },
  { id: 3, name: 'Metrics Collector', status: 'running', lastRun: 'Just now', nextRun: 'in 5 minutes' },
];

function TabPanel({ children, value, index, ...other }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`datasource-tabpanel-${index}`}
      aria-labelledby={`datasource-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
}

function StatusBadge({ status }) {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';

  const statusConfig = {
    connected: { color: '#10b981', label: 'Connected', icon: <CheckCircleIcon /> },
    disconnected: { color: '#ef4444', label: 'Disconnected', icon: <ErrorIcon /> },
    running: { color: '#10b981', label: 'Running', icon: <CheckCircleIcon /> },
    idle: { color: '#f59e0b', label: 'Idle', icon: <AccessTimeIcon /> },
    active: { color: '#10b981', label: 'Active', icon: <CheckCircleIcon /> },
    inactive: { color: '#64748b', label: 'Inactive', icon: <ErrorIcon /> },
  };

  const config = statusConfig[status] || statusConfig.disconnected;

  return (
    <Chip
      icon={config.icon}
      label={config.label}
      size="small"
      sx={{
        background: alpha(config.color, 0.2),
        color: config.color,
        fontWeight: 600,
        '& .MuiChip-icon': {
          color: config.color,
        },
      }}
    />
  );
}

function TableCard({ table, onEdit, onViewColumns }) {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';
  const [expanded, setExpanded] = useState(false);

  return (
    <Accordion
      expanded={expanded}
      onChange={() => setExpanded(!expanded)}
      sx={{
        background: isDark
          ? 'linear-gradient(180deg, #112240 0%, #0a1929 100%)'
          : 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)',
        border: `1px solid ${alpha(isDark ? '#2d3748' : '#e2e8f0', 0.5)}`,
        borderRadius: '12px !important',
        mb: 2,
        '&:before': { display: 'none' },
        boxShadow: 'none',
      }}
    >
      <AccordionSummary
        expandIcon={<ExpandMoreIcon />}
        sx={{
          borderRadius: '12px',
          '&.Mui-expanded': {
            borderBottom: `1px solid ${alpha(isDark ? '#2d3748' : '#e2e8f0', 0.3)}`,
          },
        }}
      >
        <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={2} sx={{ width: '100%' }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 48,
              height: 48,
              borderRadius: '10px',
              background: alpha(getPrimaryColor(500), 0.1),
              color: getPrimaryColor(500),
              flexShrink: 0,
            }}
          >
            <TableChartIcon />
          </Box>
          
          <Box sx={{ flex: 1, width: '100%' }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={{ xs: 0.5, sm: 2 }} mb={0.5}>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 600,
                  color: isDark ? '#ffffff' : getPrimaryColor(900),
                  fontSize: { xs: '1rem', sm: '1.25rem' },
                }}
              >
                Table Name: {table.name}
              </Typography>
              {table.businessName && (
                <Chip
                  label={table.businessName}
                  size="small"
                  icon={<BusinessIcon fontSize="small" />}
                  sx={{
                    background: alpha('#8b5cf6', 0.1),
                    color: '#8b5cf6',
                    fontWeight: 500,
                  }}
                />
              )}
            </Stack>
            
            <Typography
              variant="body2"
              sx={{
                color: isDark ? '#a0aec0' : '#64748b',
                mb: 1,
                fontSize: { xs: '0.875rem', sm: '1rem' },
              }}
            >
              {table.description}
            </Typography>
            
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 1, sm: 2 }} sx={{ flexWrap: 'wrap' }}>
              <Typography
                variant="caption"
                sx={{
                  color: isDark ? '#718096' : '#94a3b8',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                }}
              >
                <ColumnIcon fontSize="small" />
                {table.columns} columns
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: isDark ? '#718096' : '#94a3b8',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                }}
              >
                <ApiIcon fontSize="small" />
                {table.endpoints} endpoints
              </Typography>
              {/* <Typography
                variant="caption"
                sx={{
                  color: isDark ? '#718096' : '#94a3b8',
                }}
              >
                {table.rowCount.toLocaleString()} rows
              </Typography> */}
              {table.schema && (
                <Chip
                  label={`Schema: ${table.schema}`}
                  size="small"
                  sx={{
                    background: alpha('#f59e0b', 0.1),
                    color: '#f59e0b',
                    fontSize: '0.7rem',
                    height: 20,
                  }}
                />
              )}
            </Stack>
          </Box>
          
          <Stack direction="row" spacing={1} sx={{ alignSelf: { xs: 'flex-start', sm: 'center' } }}>
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(table);
              }}
              sx={{
                background: alpha('#f59e0b', 0.1),
                color: '#f59e0b',
                '&:hover': {
                  background: alpha('#f59e0b', 0.2),
                },
              }}
            >
              <EditIcon fontSize="small" />
            </IconButton>
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                onViewColumns(table);
              }}
              sx={{
                background: alpha(getPrimaryColor(500), 0.1),
                color: getPrimaryColor(500),
                '&:hover': {
                  background: alpha(getPrimaryColor(500), 0.2),
                },
              }}
            >
              <VisibilityIcon fontSize="small" />
            </IconButton>
          </Stack>
        </Stack>
      </AccordionSummary>
      
      <AccordionDetails>
        <Box sx={{ pl: { xs: 0, sm: 6 } }}>
          <Typography
            variant="subtitle2"
            sx={{
              color: isDark ? '#a0aec0' : '#64748b',
              fontWeight: 600,
              mb: 2,
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              fontSize: { xs: '0.875rem', sm: '1rem' },
            }}
          >
            <ColumnIcon fontSize="small" />
            Columns Preview ({table.columnsData.slice(0, 3).length} of {table.columns})
          </Typography>
          
          <Stack spacing={1.5}>
            {table.columnsData.slice(0, 3).map((column, idx) => (
              <Paper
                key={idx}
                sx={{
                  p: 2,
                  borderRadius: '8px',
                  background: isDark ? alpha('#ffffff', 0.03) : alpha(getPrimaryColor(500), 0.03),
                }}
              >
                <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'flex-start' }} spacing={1}>
                  <Box sx={{ flex: 1 }}>
                    <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={{ xs: 0.5, sm: 1 }} mb={0.5}>
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 600,
                          color: isDark ? '#ffffff' : getPrimaryColor(900),
                          fontFamily: 'monospace',
                          fontSize: { xs: '0.875rem', sm: '1rem' },
                        }}
                      >
                        {column.name}
                      </Typography>
                      {column.businessName && (
                        <Chip
                          label={column.businessName}
                          size="small"
                          sx={{
                            background: alpha('#8b5cf6', 0.1),
                            color: '#8b5cf6',
                            fontSize: '0.7rem',
                          }}
                        />
                      )}
                    </Stack>
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 0.5, sm: 2 }} alignItems={{ xs: 'flex-start', sm: 'center' }}>
                      <Typography
                        variant="caption"
                        sx={{
                          color: isDark ? '#a0aec0' : '#64748b',
                          fontFamily: 'monospace',
                        }}
                      >
                        {column.type}
                      </Typography>
                      <Chip
                        label={column.nullable ? 'Nullable' : 'Required'}
                        size="small"
                        sx={{
                          background: column.nullable ? alpha('#f59e0b', 0.1) : alpha('#10b981', 0.1),
                          color: column.nullable ? '#f59e0b' : '#10b981',
                          fontSize: '0.7rem',
                          height: 20,
                        }}
                      />
                    </Stack>
                    {column.description && (
                      <Typography
                        variant="caption"
                        sx={{
                          color: isDark ? '#718096' : '#94a3b8',
                          fontStyle: 'italic',
                          mt: 0.5,
                          display: 'block',
                        }}
                      >
                        {column.description}
                      </Typography>
                    )}
                  </Box>
                </Stack>
              </Paper>
            ))}
            
            {table.columnsData.length > 3 && (
              <Button
                size="small"
                onClick={() => onViewColumns(table)}
                sx={{
                  alignSelf: 'flex-start',
                  color: getPrimaryColor(500),
                  fontWeight: 600,
                  fontSize: { xs: '0.875rem', sm: '1rem' },
                }}
              >
                Edit Column Term or View All {table.columns} Columns →
              </Button>
            )}
          </Stack>
        </Box>
      </AccordionDetails>
    </Accordion>
  );
}

function EditMetadataDialog({ open, onClose, onSave, data, type }) {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';
  const [formData, setFormData] = useState({
    businessName: '',
    description: '',
    name: '',
    type: '',
  });

  // Initialize formData when data changes
  useEffect(() => {
    if (data) {
      setFormData({
        businessName: data.businessName || '',
        description: data.description || '',
        name: data.name || '',
        type: data.type || '',
      });
    }
  }, [data]);

  const handleSubmit = () => {
    onSave(formData);
    onClose();
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <Dialog
      open={open && !!data}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: '24px',
          background: isDark
            ? 'linear-gradient(180deg, #0a1929 0%, #112240 100%)'
            : 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)',
          border: `1px solid ${alpha(isDark ? '#2d3748' : '#e2e8f0', 0.5)}`,
        },
      }}
    >
      <DialogTitle
        sx={{
          background: getGradient('accent'),
          color: '#ffffff',
          fontWeight: 700,
        }}
      >
        Edit {type === 'table' ? 'Table' : 'Column'} Metadata
      </DialogTitle>
      <DialogContent sx={{ p: 3 }}>
        <Stack spacing={3}>
          <TextField
            fullWidth
            name="businessName"
            label="Business Name"
            value={formData?.businessName || ''}
            onChange={handleChange}
            placeholder="e.g., Customer Profiles"
            helperText="A user-friendly name for business users"
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '8px',
              },
            }}
          />
          
          <TextField
            fullWidth
            name="description"
            label="Description"
            value={formData?.description || ''}
            onChange={handleChange}
            multiline
            rows={4}
            placeholder="Describe what this contains..."
            helperText="Provide context about the purpose and usage"
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '8px',
              },
            }}
          />
          
          {type === 'column' && (
            <>
              <Typography
                variant="body2"
                sx={{
                  color: isDark ? '#a0aec0' : '#64748b',
                  fontWeight: 600,
                }}
              >
                Technical Details
              </Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField
                  fullWidth
                  label="Column Name"
                  value={formData?.name || ''}
                  disabled
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '8px',
                    },
                  }}
                />
                <TextField
                  fullWidth
                  label="Data Type"
                  value={formData?.type || ''}
                  disabled
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '8px',
                    },
                  }}
                />
              </Stack>
            </>
          )}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 3, pt: 0 }}>
        <Button onClick={onClose} sx={{ color: isDark ? '#a0aec0' : '#64748b' }}>
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          sx={{
            background: getGradient('accent'),
            color: '#ffffff',
            borderRadius: '8px',
            px: 3,
            '&:hover': {
              background: 'linear-gradient(135deg, #4db5ff 0%, #0077e6 100%)',
            },
          }}
        >
          Save Changes
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function ColumnsViewDialog({ open, onClose, table, onEditColumn }) {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';

  if (!table) return null;

  return (
    <Dialog
      open={open && !!table}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: '24px',
          background: isDark
            ? 'linear-gradient(180deg, #0a1929 0%, #112240 100%)'
            : 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)',
          border: `1px solid ${alpha(isDark ? '#2d3748' : '#e2e8f0', 0.5)}`,
          maxHeight: '80vh',
        },
      }}
    >
      <DialogTitle
        sx={{
          background: getGradient('accent'),
          color: '#ffffff',
          fontWeight: 700,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Box>
          <Typography variant="h6">
            {table.name} - All Columns
          </Typography>
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)' }}>
            {table.columns} columns total
          </Typography>
        </Box>
        <IconButton onClick={onClose} sx={{ color: '#ffffff' }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      
      <DialogContent sx={{ p: 0 }}>
        <TableContainer sx={{ maxHeight: '60vh' }}>
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 600, backgroundColor: isDark ? '#112240' : '#f8fafc' }}>
                  Column Name
                </TableCell>
                <TableCell sx={{ fontWeight: 600, backgroundColor: isDark ? '#112240' : '#f8fafc' }}>
                  Business Name
                </TableCell>
                <TableCell sx={{ fontWeight: 600, backgroundColor: isDark ? '#112240' : '#f8fafc' }}>
                  Data Type
                </TableCell>
                <TableCell sx={{ fontWeight: 600, backgroundColor: isDark ? '#112240' : '#f8fafc' }}>
                  Nullable
                </TableCell>
                <TableCell sx={{ fontWeight: 600, backgroundColor: isDark ? '#112240' : '#f8fafc' }}>
                  Description
                </TableCell>
                <TableCell sx={{ fontWeight: 600, backgroundColor: isDark ? '#112240' : '#f8fafc' }}>
                  Actions
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {table.columnsData.map((column) => (
                <TableRow key={column.id}>
                  <TableCell sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                    {column.name}
                  </TableCell>
                  <TableCell>
                    {column.businessName ? (
                      <Chip
                        label={column.businessName}
                        size="small"
                        sx={{
                          background: alpha('#8b5cf6', 0.1),
                          color: '#8b5cf6',
                        }}
                      />
                    ) : (
                      <Typography variant="body2" sx={{ color: isDark ? '#718096' : '#94a3b8', fontStyle: 'italic' }}>
                        Not set
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell sx={{ fontFamily: 'monospace' }}>
                    {column.type}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={column.nullable ? 'Nullable' : 'Required'}
                      size="small"
                      sx={{
                        background: column.nullable ? alpha('#f59e0b', 0.1) : alpha('#10b981', 0.1),
                        color: column.nullable ? '#f59e0b' : '#10b981',
                      }}
                    />
                  </TableCell>
                  <TableCell sx={{ maxWidth: 300 }}>
                    <Typography variant="body2" sx={{ color: isDark ? '#a0aec0' : '#64748b' }}>
                      {column.description || 'No description'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <IconButton
                      size="small"
                      onClick={() => onEditColumn(column)}
                      sx={{
                        background: alpha('#f59e0b', 0.1),
                        color: '#f59e0b',
                        '&:hover': {
                          background: alpha('#f59e0b', 0.2),
                        },
                      }}
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </DialogContent>
      
      <DialogActions sx={{ p: 3, borderTop: `1px solid ${alpha(isDark ? '#2d3748' : '#e2e8f0', 0.3)}` }}>
        <Button onClick={onClose} sx={{ color: isDark ? '#a0aec0' : '#64748b' }}>
          Close
        </Button>
        <Button
          variant="outlined"
          onClick={() => {
            // Export columns functionality
            console.log('Export columns for:', table.name);
          }}
          sx={{
            borderColor: getPrimaryColor(500),
            color: getPrimaryColor(500),
            '&:hover': {
              background: alpha(getPrimaryColor(500), 0.1),
            },
          }}
        >
          Export Columns
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default function DataSourceDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';
  const [activeTab, setActiveTab] = useState(0);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [columnsDialogOpen, setColumnsDialogOpen] = useState(false);
  const [selectedTable, setSelectedTable] = useState(null);
  const [selectedData, setSelectedData] = useState(null);
  const [selectedType, setSelectedType] = useState('table');
  const [tables] = useState(mockTables);

  const stats = [
    { label: 'Tables', value: mockDataSource.tables, color: getPrimaryColor(500) },
    { label: 'Columns', value: mockDataSource.columns, color: '#8b5cf6' },
    { label: 'API Endpoints', value: mockEndpoints.length, color: '#10b981' },
    { label: 'Data Size', value: mockDataSource.size, color: '#f59e0b' },
  ];

  const handleEditMetadata = (data, type) => {
    setSelectedData(data);
    setSelectedType(type);
    setEditDialogOpen(true);
  };

  const handleSaveMetadata = (updatedData) => {
    console.log('Save metadata:', updatedData);
    // Implement API call to save metadata
  };

  const handleViewColumns = (table) => {
    setSelectedTable(table);
    setColumnsDialogOpen(true);
  };

  const handleTestConnection = () => {
    console.log('Test connection');
  };

  const handleSyncSchema = () => {
    console.log('Sync schema');
  };

  const handleDeleteDataSource = () => {
    if (window.confirm('Are you sure you want to delete this data source?')) {
      navigate('/dashboard/data-sources');
    }
  };

  return (
    <DashboardLayout title="Data Source Details">
      <Box sx={{ width: '100%', maxWidth: '100%', overflowX: 'hidden' }}>
        <Container maxWidth="xl" sx={{ width: '100%' }}>
          {/* Header */}
          <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={2} sx={{ mb: 4 }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ xs: 'flex-start', sm: 'center' }}>
              <IconButton
                onClick={() => navigate('/dashboard/data-sources')}
                sx={{
                  background: alpha(getPrimaryColor(500), 0.1),
                  color: getPrimaryColor(500),
                  '&:hover': {
                    background: alpha(getPrimaryColor(500), 0.2),
                  },
                }}
              >
                <ArrowBackIcon />
              </IconButton>
              <Box>
                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: 800,
                    color: isDark ? '#ffffff' : getPrimaryColor(900),
                    mb: 0.5,
                    fontSize: { xs: '1.75rem', sm: '2.25rem' },
                  }}
                >
                  {mockDataSource.name}
                </Typography>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 1, sm: 2 }} alignItems={{ xs: 'flex-start', sm: 'center' }}>
                  <StatusBadge status={mockDataSource.status} />
                  <Typography
                    variant="body2"
                    sx={{
                      color: isDark ? '#a0aec0' : '#64748b',
                    }}
                  >
                    Last Connected: {mockDataSource.lastChecked}
                  </Typography>
                </Stack>
              </Box>
            </Stack>
            
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ width: { xs: '100%', sm: 'auto' } }}>
              <Button
                variant="outlined"
                startIcon={<RefreshIcon />}
                onClick={handleSyncSchema}
                sx={{
                  borderRadius: '8px',
                  border: `2px solid ${getPrimaryColor(500)}`,
                  color: getPrimaryColor(500),
                  fontWeight: 600,
                  width: { xs: '100%', sm: 'auto' },
                  '&:hover': {
                    background: alpha(getPrimaryColor(500), 0.1),
                  },
                }}
              >
                Sync Schema
              </Button>
              <Button
                variant="contained"
                startIcon={<EditIcon />}
                onClick={handleTestConnection}
                sx={{
                  borderRadius: '8px',
                  background: getGradient('accent'),
                  color: '#ffffff',
                  fontWeight: 600,
                  width: { xs: '100%', sm: 'auto' },
                  '&:hover': {
                    background: 'linear-gradient(135deg, #4db5ff 0%, #0077e6 100%)',
                  },
                }}
              >
                Test Connection
              </Button>
              <IconButton
                onClick={handleDeleteDataSource}
                sx={{
                  background: alpha('#ef4444', 0.1),
                  color: '#ef4444',
                  '&:hover': {
                    background: alpha('#ef4444', 0.2),
                  },
                  alignSelf: { xs: 'flex-start', sm: 'center' },
                }}
              >
                <DeleteIcon />
              </IconButton>
            </Stack>
          </Stack>

          {/* Stats */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            {stats.map((stat, index) => (
              <Grid size={{xs: 6, sm: 3}}  key={index}>
                <Paper
                  sx={{
                    p: 3,
                    borderRadius: '16px',
                    background: isDark
                      ? 'linear-gradient(180deg, #112240 0%, #0a1929 100%)'
                      : 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)',
                    border: `1px solid ${alpha(isDark ? '#2d3748' : '#e2e8f0', 0.5)}`,
                    textAlign: 'center',
                  }}
                >
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 800,
                      color: stat.color,
                      mb: 1,
                      fontSize: { xs: '1.5rem', sm: '2rem' },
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
                    {stat.label}
                  </Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>

          {/* Connection Details Card */}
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
            <Typography
              variant="h6"
              sx={{
                fontWeight: 600,
                color: isDark ? '#ffffff' : getPrimaryColor(900),
                mb: 3,
              }}
            >
              Connection Details
            </Typography>
            
            <Grid container spacing={3}>
              {[
                { label: 'Database Type', value: 'PostgreSQL' },
                { label: 'Database Host', value: `${mockDataSource.host}:${mockDataSource.port}` },
                { label: 'Database Name', value: mockDataSource.database },
                { label: 'Connection Time', value: mockDataSource.connectionTime },
              ].map((item, index) => (
                <Grid size={{xs: 12, sm: 6, md: 3}} key={index}>
                  <Typography
                    variant="caption"
                    sx={{
                      color: isDark ? '#718096' : '#94a3b8',
                      fontWeight: 500,
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                    }}
                  >
                    {item.label}
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{
                      fontWeight: 600,
                      color: isDark ? '#ffffff' : getPrimaryColor(900),
                      mt: 0.5,
                      wordBreak: 'break-word',
                    }}
                  >
                    {item.value}
                  </Typography>
                </Grid>
              ))}
            </Grid>
          </Paper>

          {/* Tabs */}
          <Paper
            sx={{
              borderRadius: '16px',
              background: isDark
                ? 'linear-gradient(180deg, #112240 0%, #0a1929 100%)'
                : 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)',
              border: `1px solid ${alpha(isDark ? '#2d3748' : '#e2e8f0', 0.5)}`,
              overflow: 'hidden',
              p: 2
            }}
          >
            <Box sx={{ borderBottom: 1, borderColor: isDark ? '#2d3748' : '#e2e8f0' }}>
              <Tabs
                value={activeTab}
                onChange={(e, newValue) => setActiveTab(newValue)}
                variant="scrollable"
                scrollButtons="auto"
                sx={{
                  '& .MuiTab-root': {
                    fontWeight: 600,
                    textTransform: 'none',
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                    py: 2,
                    minHeight: 'auto',
                    minWidth: { xs: 'auto', sm: '160px' },
                  },
                  '& .Mui-selected': {
                    color: getPrimaryColor(500),
                  },
                  '& .MuiTabs-indicator': {
                    backgroundColor: getPrimaryColor(500),
                  },
                }}
              >
                <Tab icon={<TableChartIcon />} iconPosition="start" label="Tables & Schema" />
                <Tab icon={<SchemaIcon />} iconPosition="start" label="Database Schemas" />
                <Tab icon={<ApiIcon />} iconPosition="start" label="API Endpoints" />
                <Tab icon={<SettingsIcon />} iconPosition="start" label="Background Agents" />
              </Tabs>
            </Box>

            {/* Tab 1: Tables & Schema */}
            <TabPanel value={activeTab} index={0}>
              <Stack spacing={3}>
                <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={2}>
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 600,
                      color: isDark ? '#ffffff' : getPrimaryColor(900),
                    }}
                  >
                    Database Tables
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      color: isDark ? '#a0aec0' : '#64748b',
                    }}
                  >
                    {tables.length} tables
                  </Typography>
                </Stack>
                
                <Stack spacing={2}>
                  {tables.map((table) => (
                    <TableCard
                      key={table.id}
                      table={table}
                      onEdit={() => handleEditMetadata(table, 'table')}
                      onViewColumns={handleViewColumns}
                    />
                  ))}
                </Stack>
              </Stack>
            </TabPanel>

            {/* Tab 2: Database Schemas */}
            <TabPanel value={activeTab} index={1}>
              <Stack spacing={3}>
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 600,
                    color: isDark ? '#ffffff' : getPrimaryColor(900),
                  }}
                >
                  Database Schemas
                </Typography>
                
                <Grid container spacing={3}>
                  {mockSchemas.map((schema) => (
                    <Grid size={{xs: 12, sm: 6, md: 3}} key={schema.name}>
                      <Paper
                        sx={{
                          p: 3,
                          borderRadius: '12px',
                          background: isDark
                            ? 'linear-gradient(180deg, #112240 0%, #0a1929 100%)'
                            : 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)',
                          border: `1px solid ${alpha(isDark ? '#2d3748' : '#e2e8f0', 0.5)}`,
                          height: '100%',
                        }}
                      >
                        <Stack spacing={2}>
                          <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                            <Typography
                              variant="h6"
                              sx={{
                                fontWeight: 600,
                                color: isDark ? '#ffffff' : getPrimaryColor(900),
                              }}
                            >
                              {schema.name}
                            </Typography>
                            <Chip
                              label={`${schema.tableCount} tables`}
                              size="small"
                              sx={{
                                background: alpha(getPrimaryColor(500), 0.1),
                                color: getPrimaryColor(500),
                                fontWeight: 500,
                              }}
                            />
                          </Stack>
                          
                          <Typography
                            variant="body2"
                            sx={{
                              color: isDark ? '#a0aec0' : '#64748b',
                            }}
                          >
                            {schema.description}
                          </Typography>
                          
                          <Button
                            variant="outlined"
                            size="small"
                            sx={{
                              borderColor: getPrimaryColor(500),
                              color: getPrimaryColor(500),
                              '&:hover': {
                                background: alpha(getPrimaryColor(500), 0.1),
                              },
                            }}
                          >
                            View Tables
                          </Button>
                        </Stack>
                      </Paper>
                    </Grid>
                  ))}
                </Grid>
              </Stack>
            </TabPanel>

            {/* Tab 3: API Endpoints */}
            <TabPanel value={activeTab} index={2}>
              <Stack spacing={3}>
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 600,
                    color: isDark ? '#ffffff' : getPrimaryColor(900),
                  }}
                >
                  API Endpoints
                </Typography>
                
                <Grid container spacing={3}>
                  {mockEndpoints.map((endpoint) => (
                    <Grid size={{xs: 12, md: 6}} key={endpoint.id}>
                      <Paper
                        sx={{
                          p: 3,
                          borderRadius: '12px',
                          background: isDark
                            ? 'linear-gradient(180deg, #112240 0%, #0a1929 100%)'
                            : 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)',
                          border: `1px solid ${alpha(isDark ? '#2d3748' : '#e2e8f0', 0.5)}`,
                        }}
                      >
                        <Stack spacing={2}>
                          <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'flex-start' }} spacing={1}>
                            <Stack spacing={0.5}>
                              <Typography
                                variant="body1"
                                sx={{
                                  fontWeight: 600,
                                  color: isDark ? '#ffffff' : getPrimaryColor(900),
                                  fontFamily: 'monospace',
                                  fontSize: { xs: '0.875rem', sm: '1rem' },
                                }}
                              >
                                {endpoint.path}
                              </Typography>
                              <Chip
                                label={endpoint.method}
                                size="small"
                                sx={{
                                  background: endpoint.method === 'GET' 
                                    ? alpha('#10b981', 0.2)
                                    : endpoint.method === 'POST'
                                    ? alpha('#3b82f6', 0.2)
                                    : alpha('#f59e0b', 0.2),
                                  color: endpoint.method === 'GET'
                                    ? '#10b981'
                                    : endpoint.method === 'POST'
                                    ? '#3b82f6'
                                    : '#f59e0b',
                                  fontWeight: 600,
                                  fontSize: '0.7rem',
                                }}
                              />
                            </Stack>
                            <StatusBadge status={endpoint.status} />
                          </Stack>
                          
                          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3}>
                            <Box>
                              <Typography
                                variant="caption"
                                sx={{
                                  color: isDark ? '#718096' : '#94a3b8',
                                }}
                              >
                                Table
                              </Typography>
                              <Typography
                                variant="body2"
                                sx={{
                                  fontWeight: 500,
                                  color: isDark ? '#e2e8f0' : '#0f172a',
                                }}
                              >
                                {endpoint.table}
                              </Typography>
                            </Box>
                            
                          </Stack>
                        </Stack>
                      </Paper>
                    </Grid>
                  ))}
                </Grid>
              </Stack>
            </TabPanel>

            {/* Tab 4: Background Agents */}
            <TabPanel value={activeTab} index={3}>
              <Stack spacing={3}>
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 600,
                    color: isDark ? '#ffffff' : getPrimaryColor(900),
                  }}
                >
                  Background Agents
                </Typography>
                
                <Grid container spacing={3}>
                  {mockAgents.map((agent) => (
                    <Grid size={{xs: 12, md: 4}} key={agent.id}>
                      <Paper
                        sx={{
                          p: 3,
                          borderRadius: '12px',
                          background: isDark
                            ? 'linear-gradient(180deg, #112240 0%, #0a1929 100%)'
                            : 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)',
                          border: `1px solid ${alpha(isDark ? '#2d3748' : '#e2e8f0', 0.5)}`,
                        }}
                      >
                        <Stack spacing={2}>
                          <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'flex-start' }} spacing={1}>
                            <Typography
                              variant="h6"
                              sx={{
                                fontWeight: 600,
                                color: isDark ? '#ffffff' : getPrimaryColor(900),
                              }}
                            >
                              {agent.name}
                            </Typography>
                            <StatusBadge status={agent.status} />
                          </Stack>
                          
                          <Stack spacing={1.5}>
                            <Box>
                              <Typography
                                variant="caption"
                                sx={{
                                  color: isDark ? '#718096' : '#94a3b8',
                                }}
                              >
                                Last Run
                              </Typography>
                              <Typography
                                variant="body2"
                                sx={{
                                  fontWeight: 500,
                                  color: isDark ? '#e2e8f0' : '#0f172a',
                                }}
                              >
                                {agent.lastRun}
                              </Typography>
                            </Box>
                            <Box>
                              <Typography
                                variant="caption"
                                sx={{
                                  color: isDark ? '#718096' : '#94a3b8',
                                }}
                              >
                                Next Run
                              </Typography>
                              <Typography
                                variant="body2"
                                sx={{
                                  fontWeight: 500,
                                  color: isDark ? '#e2e8f0' : '#0f172a',
                                }}
                              >
                                {agent.nextRun}
                              </Typography>
                            </Box>
                          </Stack>
                          
                          <Button
                            variant="outlined"
                            size="small"
                            sx={{
                              borderColor: getPrimaryColor(500),
                              color: getPrimaryColor(500),
                              '&:hover': {
                                background: alpha(getPrimaryColor(500), 0.1),
                              },
                            }}
                          >
                            View Logs
                          </Button>
                        </Stack>
                      </Paper>
                    </Grid>
                  ))}
                </Grid>
              </Stack>
            </TabPanel>
          </Paper>
        </Container>
      </Box>

      {/* Edit Metadata Dialog */}
      <EditMetadataDialog
        open={editDialogOpen}
        onClose={() => {
          setEditDialogOpen(false);
          setSelectedData(null);
        }}
        onSave={handleSaveMetadata}
        data={selectedData}
        type={selectedType}
      />

      {/* Columns View Dialog */}
      <ColumnsViewDialog
        open={columnsDialogOpen}
        onClose={() => {
          setColumnsDialogOpen(false);
          setSelectedTable(null);
        }}
        table={selectedTable}
        onEditColumn={(column) => handleEditMetadata(column, 'column')}
      />
    </DashboardLayout>
  );
}