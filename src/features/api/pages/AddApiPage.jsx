import {
  Box,
  Container,
  Typography,
  Button,
  Stepper,
  Step,
  StepLabel,
  Paper,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Grid,
  Card,
  CardContent,
  IconButton,
  Checkbox,
  ListItemText,
  OutlinedInput,
  FormControlLabel,
  Switch,
  Divider,
  Stack,
  Alert,
  alpha,
  Tooltip,
  InputAdornment,
  Autocomplete,
  Tabs,
  Tab,
} from '@mui/material';
import DashboardLayout from '../../dashboard/pages/DashboardLayout';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import InfoIcon from '@mui/icons-material/Info';
import TableViewIcon from '@mui/icons-material/TableView';
import LinkIcon from '@mui/icons-material/Link';
import FilterListIcon from '@mui/icons-material/FilterList';
import PreviewIcon from '@mui/icons-material/Preview';
import SchemaIcon from '@mui/icons-material/Schema';
import { useState } from 'react';
import { useThemeMode } from '../../../theme/ThemeModeContext';
import { getPrimaryColor, getGradient } from '../../../theme/tokens';
import { useNavigate } from 'react-router-dom';

// Mock data for data sources
const mockDataSources = [
  {
    id: 1,
    name: 'Production DB',
    type: 'postgresql',
    tables: [
      { name: 'users', columns: ['id', 'name', 'email', 'created_at', 'status'] },
      { name: 'orders', columns: ['order_id', 'user_id', 'amount', 'status', 'created_at'] },
      { name: 'products', columns: ['product_id', 'name', 'price', 'category', 'stock'] },
      { name: 'categories', columns: ['category_id', 'name', 'description'] },
    ],
  },
  {
    id: 2,
    name: 'Analytics Warehouse',
    type: 'mysql',
    tables: [
      { name: 'analytics_events', columns: ['event_id', 'user_id', 'event_type', 'timestamp', 'metadata'] },
      { name: 'user_sessions', columns: ['session_id', 'user_id', 'start_time', 'end_time', 'duration'] },
    ],
  },
];

// Mock business terms mapping
const businessTerms = {
  id: 'identifier',
  name: 'full_name',
  email: 'email_address',
  created_at: 'creation_date',
  user_id: 'user_identifier',
  order_id: 'order_identifier',
  amount: 'total_amount',
  price: 'unit_price',
  category: 'product_category',
  stock: 'inventory_count',
};

const steps = ['Basic Info', 'Data Source & Tables', 'Fields & Mapping', 'Filters & Conditions', 'Joins', 'Review & Create'];

export default function CreateAPIPage() {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState({
    // Step 1
    name: '',
    description: '',
    endpoint: '',
    
    // Step 2
    dataSource: '',
    tables: [],
    primaryTable: '',
    primaryKey: '',
    
    // Step 3
    selectedFields: [],
    fieldMappings: {},
    
    // Step 4
    filters: [],
    
    // Step 5
    joins: [],
  });

  const [errors, setErrors] = useState({});
  const [previewQuery, setPreviewQuery] = useState('');

  // Handle next step
  const handleNext = () => {
    // Validate current step
    const currentErrors = validateStep(activeStep);
    if (Object.keys(currentErrors).length > 0) {
      setErrors(currentErrors);
      return;
    }
    
    setErrors({});
    setActiveStep((prevStep) => prevStep + 1);
    
    // Generate preview when moving to review step
    if (activeStep === 4) {
      generatePreview();
    }
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
    setErrors({});
  };

  const validateStep = (step) => {
    const newErrors = {};
    
    switch (step) {
      case 0: // Basic Info
        if (!formData.name.trim()) newErrors.name = 'API name is required';
        if (!formData.endpoint.trim()) newErrors.endpoint = 'Endpoint is required';
        if (!formData.endpoint.startsWith('/')) newErrors.endpoint = 'Endpoint must start with /';
        break;
      case 1: // Data Source & Tables
        if (!formData.dataSource) newErrors.dataSource = 'Data source is required';
        if (!formData.primaryTable) newErrors.primaryTable = 'Primary table is required';
        if (!formData.primaryKey) newErrors.primaryKey = 'Primary key is required';
        break;
      case 2: // Fields & Mapping
        if (formData.selectedFields.length === 0) newErrors.fields = 'At least one field is required';
        break;
    }
    
    return newErrors;
  };

  // Get selected data source
  const selectedDataSource = mockDataSources.find(ds => ds.id === parseInt(formData.dataSource));

  // Get selected table
  const selectedTable = selectedDataSource?.tables?.find(t => t.name === formData.primaryTable);

  // Handle table selection
  const handleTableSelect = (tableName) => {
    const currentTables = [...formData.tables];
    if (currentTables.includes(tableName)) {
      setFormData({
        ...formData,
        tables: currentTables.filter(t => t !== tableName),
        primaryTable: formData.primaryTable === tableName ? '' : formData.primaryTable,
      });
    } else {
      setFormData({
        ...formData,
        tables: [...currentTables, tableName],
      });
    }
  };

  // Handle field selection
  const handleFieldSelect = (field) => {
    const currentFields = [...formData.selectedFields];
    const fieldMappings = { ...formData.fieldMappings };
    
    if (currentFields.includes(field)) {
      // Remove field
      delete fieldMappings[field];
      setFormData({
        ...formData,
        selectedFields: currentFields.filter(f => f !== field),
        fieldMappings,
      });
    } else {
      // Add field with auto-generated business name
      const businessName = generateBusinessName(field);
      setFormData({
        ...formData,
        selectedFields: [...currentFields, field],
        fieldMappings: {
          ...fieldMappings,
          [field]: businessName,
        },
      });
    }
  };

  // Generate business name from column name
  const generateBusinessName = (columnName) => {
    if (businessTerms[columnName]) {
      return businessTerms[columnName];
    }
    
    // Convert snake_case to readable format
    return columnName
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join('_');
  };

  // Add new filter
  const handleAddFilter = () => {
    setFormData({
      ...formData,
      filters: [
        ...formData.filters,
        { field: '', operator: '=', value: '', valueType: 'parameter' }
      ],
    });
  };

  // Update filter
  const handleUpdateFilter = (index, field, value) => {
    const newFilters = [...formData.filters];
    newFilters[index] = { ...newFilters[index], [field]: value };
    setFormData({ ...formData, filters: newFilters });
  };

  // Remove filter
  const handleRemoveFilter = (index) => {
    const newFilters = formData.filters.filter((_, i) => i !== index);
    setFormData({ ...formData, filters: newFilters });
  };

  // Add new join
  const handleAddJoin = () => {
    setFormData({
      ...formData,
      joins: [
        ...formData.joins,
        { type: 'INNER', leftTable: '', rightTable: '', leftColumn: '', rightColumn: '' }
      ],
    });
  };

  // Update join
  const handleUpdateJoin = (index, field, value) => {
    const newJoins = [...formData.joins];
    newJoins[index] = { ...newJoins[index], [field]: value };
    setFormData({ ...formData, joins: newJoins });
  };

  // Remove join
  const handleRemoveJoin = (index) => {
    const newJoins = formData.joins.filter((_, i) => i !== index);
    setFormData({ ...formData, joins: newJoins });
  };

  // Generate preview SQL
  const generatePreview = () => {
    if (!selectedTable) return '';
    
    const fields = formData.selectedFields
      .map(field => `${formData.fieldMappings[field]} AS "${field}"`)
      .join(', ');
    
    let query = `SELECT ${fields || '*'} FROM ${formData.primaryTable}`;
    
    // Add joins
    formData.joins.forEach(join => {
      query += ` ${join.type} JOIN ${join.rightTable} ON ${join.leftTable}.${join.leftColumn} = ${join.rightTable}.${join.rightColumn}`;
    });
    
    // Add filters
    if (formData.filters.length > 0) {
      query += ' WHERE ';
      const filterConditions = formData.filters.map(filter => {
        if (filter.valueType === 'parameter') {
          return `${filter.field} ${filter.operator} :${filter.field}`;
        }
        return `${filter.field} ${filter.operator} ${filter.value}`;
      });
      query += filterConditions.join(' AND ');
    }
    
    setPreviewQuery(query);
  };

  // Handle form submission
  const handleSubmit = () => {
    console.log('API Created:', formData);
    // TODO: Submit to backend
    navigate('/apis');
  };

  // Render step content
  const getStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Box sx={{ maxWidth: 800, mx: 'auto' }}>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 600, color: getPrimaryColor(500) }}>
              Basic Information
            </Typography>
            
            <Grid container spacing={3}>
              <Grid size={{xs: 12}}>
                <TextField
                  fullWidth
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      API Name
                      <Tooltip title="Give your API a descriptive name">
                        <HelpOutlineIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                      </Tooltip>
                    </Box>
                  }
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  error={!!errors.name}
                  helperText={errors.name}
                  placeholder="e.g., User Orders API"
                  sx={{ mb: 2 }}
                />
              </Grid>
              
              <Grid size={{xs: 12}}>
                <TextField
                  fullWidth
                  label={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      Endpoint
                      <Tooltip title="The URL path where your API will be accessible">
                        <HelpOutlineIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                      </Tooltip>
                    </Box>
                  }
                  value={formData.endpoint}
                  onChange={(e) => setFormData({ ...formData, endpoint: e.target.value })}
                  error={!!errors.endpoint}
                  helperText={errors.endpoint || 'Must start with /'}
                  placeholder="/api/v1/user-orders"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LinkIcon sx={{ color: getPrimaryColor(500) }} />
                      </InputAdornment>
                    ),
                  }}
                  sx={{ mb: 2 }}
                />
              </Grid>
              
              <Grid size={{xs: 12}}>
                <TextField
                  fullWidth
                  label="Description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  multiline
                  rows={4}
                  placeholder="Describe what this API does and what data it provides..."
                  sx={{ mb: 2 }}
                />
              </Grid>
            </Grid>
          </Box>
        );

      case 1:
        return (
          <Box sx={{ maxWidth: 1000, mx: 'auto' }}>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 600, color: getPrimaryColor(500) }}>
              Select Data Source & Tables
            </Typography>
            
            <Grid container spacing={3}>
              {/* Data Source Selection */}
              <Grid size={{xs: 12}}>
                <FormControl fullWidth error={!!errors.dataSource}>
                  <InputLabel>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      Data Source
                      <Tooltip title="Choose the database where your data is stored">
                        <HelpOutlineIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                      </Tooltip>
                    </Box>
                  </InputLabel>
                  <Select
                    value={formData.dataSource}
                    onChange={(e) => setFormData({ 
                      ...formData, 
                      dataSource: e.target.value,
                      tables: [],
                      primaryTable: '',
                      primaryKey: '',
                    })}
                    label="Data Source"
                  >
                    {mockDataSources.map((ds) => (
                      <MenuItem key={ds.id} value={ds.id}>
                        <Stack direction="row" alignItems="center" spacing={2}>
                          <TableViewIcon sx={{ color: getPrimaryColor(500) }} />
                          <Box>
                            <Typography variant="body1">{ds.name}</Typography>
                            <Typography variant="caption" color="text.secondary">
                              {ds.type.toUpperCase()}
                            </Typography>
                          </Box>
                        </Stack>
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.dataSource && (
                    <Typography variant="caption" color="error" sx={{ mt: 0.5, display: 'block' }}>
                      {errors.dataSource}
                    </Typography>
                  )}
                </FormControl>
              </Grid>

              {/* Table Selection */}
              {selectedDataSource && (
                <Grid size={{xs: 12}}>
                  <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
                    Select Tables
                    <Tooltip title="Choose tables that contain the data you need for your API">
                      <HelpOutlineIcon fontSize="small" sx={{ ml: 1, color: 'text.secondary' }} />
                    </Tooltip>
                  </Typography>
                  
                  <Grid container spacing={2}>
                    {selectedDataSource.tables.map((table) => (
                      <Grid size={{xs: 12, sm: 6, md: 4}} key={table.name}>
                        <Card
                          sx={{
                            cursor: 'pointer',
                            border: `2px solid ${
                              formData.primaryTable === table.name 
                                ? getPrimaryColor(500) 
                                : formData.tables.includes(table.name)
                                ? alpha(getPrimaryColor(500), 0.3)
                                : 'transparent'
                            }`,
                            '&:hover': {
                              borderColor: getPrimaryColor(300),
                            },
                          }}
                          onClick={() => handleTableSelect(table.name)}
                        >
                          <CardContent>
                            <Stack direction="row" alignItems="center" spacing={2}>
                              <Checkbox
                                checked={formData.tables.includes(table.name)}
                                onChange={() => handleTableSelect(table.name)}
                              />
                              <Box sx={{ flexGrow: 1 }}>
                                <Typography variant="subtitle1" fontWeight={600}>
                                  {table.name}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  {table.columns.length} columns
                                </Typography>
                              </Box>
                              {formData.primaryTable === table.name && (
                                <Chip 
                                  label="Primary" 
                                  size="small" 
                                  color="primary"
                                  variant="outlined"
                                />
                              )}
                            </Stack>
                            
                            {formData.tables.includes(table.name) && (
                              <Button
                                size="small"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setFormData({ ...formData, primaryTable: table.name, primaryKey: '' });
                                }}
                                sx={{ mt: 1 }}
                                variant={formData.primaryTable === table.name ? "contained" : "outlined"}
                              >
                                {formData.primaryTable === table.name ? 'Primary Table' : 'Set as Primary'}
                              </Button>
                            )}
                          </CardContent>
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                  
                  {errors.primaryTable && (
                    <Alert severity="error" sx={{ mt: 2 }}>
                      {errors.primaryTable}
                    </Alert>
                  )}
                </Grid>
              )}

              {/* Primary Key Selection */}
              {formData.primaryTable && selectedTable && (
                <Grid size={{xs: 12}}>
                  <FormControl fullWidth error={!!errors.primaryKey}>
                    <InputLabel>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        Primary Key
                        <Tooltip title="Select the unique identifier column for the primary table">
                          <HelpOutlineIcon fontSize="small" sx={{ color: 'text.secondary' }} />
                        </Tooltip>
                      </Box>
                    </InputLabel>
                    <Select
                      value={formData.primaryKey}
                      onChange={(e) => setFormData({ ...formData, primaryKey: e.target.value })}
                      label="Primary Key"
                    >
                      {selectedTable.columns.map((column) => (
                        <MenuItem key={column} value={column}>
                          {column}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.primaryKey && (
                      <Typography variant="caption" color="error" sx={{ mt: 0.5, display: 'block' }}>
                        {errors.primaryKey}
                      </Typography>
                    )}
                  </FormControl>
                </Grid>
              )}
            </Grid>
          </Box>
        );

      case 2:
        return (
          <Box sx={{ maxWidth: 1000, mx: 'auto' }}>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 600, color: getPrimaryColor(500) }}>
              Select & Map Fields
            </Typography>
            
            {errors.fields && (
              <Alert severity="error" sx={{ mb: 3 }}>
                {errors.fields}
              </Alert>
            )}
            
            {selectedTable ? (
              <Grid container spacing={3}>
                {/* Available Fields */}
                <Grid size={{xs: 12, md: 6}}>
                  <Paper sx={{ p: 3, height: '100%' }}>
                    <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
                      Available Columns
                      <Tooltip title="Select columns to include in your API response">
                        <HelpOutlineIcon fontSize="small" sx={{ ml: 1, color: 'text.secondary' }} />
                      </Tooltip>
                    </Typography>
                    
                    <Grid container spacing={1}>
                      {selectedTable.columns.map((column) => (
                        <Grid size={{xs: 12}} key={column}>
                          <Card
                            sx={{
                              cursor: 'pointer',
                              border: `1px solid ${
                                formData.selectedFields.includes(column)
                                  ? getPrimaryColor(500)
                                  : alpha('#e2e8f0', 0.5)
                              }`,
                              '&:hover': {
                                borderColor: getPrimaryColor(300),
                              },
                            }}
                            onClick={() => handleFieldSelect(column)}
                          >
                            <CardContent sx={{ py: 1.5, px: 2 }}>
                              <Stack direction="row" alignItems="center" spacing={2}>
                                <Checkbox
                                  checked={formData.selectedFields.includes(column)}
                                  onChange={() => handleFieldSelect(column)}
                                  size="small"
                                />
                                <Typography variant="body2" sx={{ flexGrow: 1 }}>
                                  {column}
                                </Typography>
                                {column === formData.primaryKey && (
                                  <Chip label="PK" size="small" color="primary" variant="outlined" />
                                )}
                              </Stack>
                            </CardContent>
                          </Card>
                        </Grid>
                      ))}
                    </Grid>
                  </Paper>
                </Grid>

                {/* Field Mappings */}
                <Grid size={{xs: 12, md: 6}}>
                  <Paper sx={{ p: 3, height: '100%' }}>
                    <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
                      Field Mappings
                      <Tooltip title="Customize how fields appear in the API response">
                        <HelpOutlineIcon fontSize="small" sx={{ ml: 1, color: 'text.secondary' }} />
                      </Tooltip>
                    </Typography>
                    
                    {formData.selectedFields.length === 0 ? (
                      <Box sx={{ textAlign: 'center', py: 4 }}>
                        <InfoIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                        <Typography color="text.secondary">
                          Select columns from the left to map them
                        </Typography>
                      </Box>
                    ) : (
                      <Stack spacing={2}>
                        {formData.selectedFields.map((field) => (
                          <Box key={field}>
                            <Stack direction="row" alignItems="center" spacing={2}>
                              <Typography variant="body2" color="text.secondary" sx={{ minWidth: 150 }}>
                                {field}
                              </Typography>
                              <Typography variant="body2">→</Typography>
                              <TextField
                                size="small"
                                value={formData.fieldMappings[field] || ''}
                                onChange={(e) => setFormData({
                                  ...formData,
                                  fieldMappings: {
                                    ...formData.fieldMappings,
                                    [field]: e.target.value,
                                  },
                                })}
                                placeholder="Business name"
                                fullWidth
                              />
                            </Stack>
                            <Divider sx={{ mt: 2 }} />
                          </Box>
                        ))}
                      </Stack>
                    )}
                  </Paper>
                </Grid>
              </Grid>
            ) : (
              <Alert severity="info">
                Please select a primary table in the previous step
              </Alert>
            )}
          </Box>
        );

      case 3:
        return (
          <Box sx={{ maxWidth: 800, mx: 'auto' }}>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 600, color: getPrimaryColor(500) }}>
              Add Filters & Conditions
              <Tooltip title="Define filters to restrict the data returned by your API">
                <HelpOutlineIcon fontSize="small" sx={{ ml: 1, color: 'text.secondary' }} />
              </Tooltip>
            </Typography>
            
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Add filters to make your API more specific. Filters can be parameterized (dynamic) or constant.
              </Typography>
              
              {formData.filters.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <FilterListIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                  <Typography color="text.secondary" sx={{ mb: 2 }}>
                    No filters added. Your API will return all records.
                  </Typography>
                  <Button
                    variant="outlined"
                    startIcon={<AddIcon />}
                    onClick={handleAddFilter}
                  >
                    Add First Filter
                  </Button>
                </Box>
              ) : (
                <Stack spacing={3}>
                  {formData.filters.map((filter, index) => (
                    <Paper key={index} variant="outlined" sx={{ p: 2 }}>
                      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 2 }}>
                        <Typography variant="subtitle2">
                          Filter #{index + 1}
                        </Typography>
                        <IconButton
                          size="small"
                          onClick={() => handleRemoveFilter(index)}
                          color="error"
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Stack>
                      
                      <Grid container spacing={2}>
                        <Grid size={{xs: 12, md: 4}}>
                          <FormControl fullWidth size="small">
                            <InputLabel>Field</InputLabel>
                            <Select
                              value={filter.field}
                              onChange={(e) => handleUpdateFilter(index, 'field', e.target.value)}
                              label="Field"
                            >
                              {selectedTable?.columns.map((column) => (
                                <MenuItem key={column} value={column}>
                                  {column}
                                </MenuItem>
                              ))}
                            </Select>
                          </FormControl>
                        </Grid>
                        
                        <Grid size={{xs: 12, md: 3}}>
                          <FormControl fullWidth size="small">
                            <InputLabel>Operator</InputLabel>
                            <Select
                              value={filter.operator}
                              onChange={(e) => handleUpdateFilter(index, 'operator', e.target.value)}
                              label="Operator"
                            >
                              <MenuItem value="=">= (Equals)</MenuItem>
                              <MenuItem value="!=">≠ (Not Equals)</MenuItem>
                              <MenuItem value=">">&gt; (Greater Than)</MenuItem>
                              <MenuItem value=">=">≥ (Greater Than or Equal)</MenuItem>
                              <MenuItem value="<">&lt; (Less Than)</MenuItem>
                              <MenuItem value="<=">≤ (Less Than or Equal)</MenuItem>
                              <MenuItem value="LIKE">LIKE (Pattern Match)</MenuItem>
                              <MenuItem value="IN">IN (List of Values)</MenuItem>
                            </Select>
                          </FormControl>
                        </Grid>
                        
                        <Grid size={{xs: 12, md: 3}}>
                          <FormControl fullWidth size="small">
                            <InputLabel>Value Type</InputLabel>
                            <Select
                              value={filter.valueType}
                              onChange={(e) => handleUpdateFilter(index, 'valueType', e.target.value)}
                              label="Value Type"
                            >
                              <MenuItem value="parameter">Parameter (Dynamic)</MenuItem>
                              <MenuItem value="constant">Constant (Fixed)</MenuItem>
                            </Select>
                          </FormControl>
                        </Grid>
                        
                        <Grid size={{xs: 12, md: 2}} >
                          <TextField
                            fullWidth
                            size="small"
                            label="Value"
                            value={filter.value}
                            onChange={(e) => handleUpdateFilter(index, 'value', e.target.value)}
                            placeholder={filter.valueType === 'parameter' ? 'param_name' : 'value'}
                          />
                        </Grid>
                      </Grid>
                    </Paper>
                  ))}
                </Stack>
              )}
              
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={handleAddFilter}
                sx={{ mt: 3 }}
              >
                Add Filter
              </Button>
            </Paper>
          </Box>
        );

      case 4:
        return (
          <Box sx={{ maxWidth: 800, mx: 'auto' }}>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 600, color: getPrimaryColor(500) }}>
              Define Table Joins
              <Tooltip title="Join multiple tables to combine related data">
                <HelpOutlineIcon fontSize="small" sx={{ ml: 1, color: 'text.secondary' }} />
              </Tooltip>
            </Typography>
            
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Define how tables should be joined to combine data from multiple sources.
              </Typography>
              
              {formData.joins.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <SchemaIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                  <Typography color="text.secondary" sx={{ mb: 2 }}>
                    No joins added. Your API will only query the primary table.
                  </Typography>
                  <Button
                    variant="outlined"
                    startIcon={<AddIcon />}
                    onClick={handleAddJoin}
                  >
                    Add First Join
                  </Button>
                </Box>
              ) : (
                <Stack spacing={3}>
                  {formData.joins.map((join, index) => (
                    <Paper key={index} variant="outlined" sx={{ p: 2 }}>
                      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 2 }}>
                        <Typography variant="subtitle2">
                          Join #{index + 1}
                        </Typography>
                        <IconButton
                          size="small"
                          onClick={() => handleRemoveJoin(index)}
                          color="error"
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Stack>
                      
                      <Grid container spacing={2}>
                        <Grid size={{xs: 2, md: 3}}>
                          <FormControl fullWidth size="small">
                            <InputLabel>Join Type</InputLabel>
                            <Select
                              value={join.type}
                              onChange={(e) => handleUpdateJoin(index, 'type', e.target.value)}
                              label="Join Type"
                            >
                              <MenuItem value="INNER">INNER JOIN</MenuItem>
                              <MenuItem value="LEFT">LEFT JOIN</MenuItem>
                              <MenuItem value="RIGHT">RIGHT JOIN</MenuItem>
                              <MenuItem value="FULL">FULL JOIN</MenuItem>
                            </Select>
                          </FormControl>
                        </Grid>
                        
                        <Grid size={{xs: 12, md: 4}} >
                          <FormControl fullWidth size="small">
                            <InputLabel>Left Table</InputLabel>
                            <Select
                              value={join.leftTable}
                              onChange={(e) => handleUpdateJoin(index, 'leftTable', e.target.value)}
                              label="Left Table"
                            >
                              {formData.tables.map((table) => (
                                <MenuItem key={table} value={table}>
                                  {table}
                                </MenuItem>
                              ))}
                            </Select>
                          </FormControl>
                        </Grid>
                        
                        <Grid size={{xs: 12, md: 5}}>
                          <TextField
                            fullWidth
                            size="small"
                            label="Left Column"
                            value={join.leftColumn}
                            onChange={(e) => handleUpdateJoin(index, 'leftColumn', e.target.value)}
                            placeholder="column_name"
                          />
                        </Grid>
                        
                        <Grid size={{xs: 12}}>
                          <Divider sx={{ my: 1 }}>
                            <Typography variant="caption" color="text.secondary">
                              ON
                            </Typography>
                          </Divider>
                        </Grid>
                        
                        <Grid size={{xs: 12, md: 4}}>
                          <FormControl fullWidth size="small">
                            <InputLabel>Right Table</InputLabel>
                            <Select
                              value={join.rightTable}
                              onChange={(e) => handleUpdateJoin(index, 'rightTable', e.target.value)}
                              label="Right Table"
                            >
                              {formData.tables
                                .filter(table => table !== join.leftTable)
                                .map((table) => (
                                  <MenuItem key={table} value={table}>
                                    {table}
                                  </MenuItem>
                                ))}
                            </Select>
                          </FormControl>
                        </Grid>
                        
                        <Grid size={{xs: 12, md: 5}}>
                          <TextField
                            fullWidth
                            size="small"
                            label="Right Column"
                            value={join.rightColumn}
                            onChange={(e) => handleUpdateJoin(index, 'rightColumn', e.target.value)}
                            placeholder="column_name"
                          />
                        </Grid>
                      </Grid>
                    </Paper>
                  ))}
                </Stack>
              )}
              
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={handleAddJoin}
                sx={{ mt: 3 }}
                disabled={formData.tables.length < 2}
              >
                Add Join
              </Button>
              
              {formData.tables.length < 2 && (
                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                  Need at least 2 selected tables to create joins
                </Typography>
              )}
            </Paper>
          </Box>
        );

      case 5:
        return (
          <Box sx={{ maxWidth: 1000, mx: 'auto' }}>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 600, color: getPrimaryColor(500) }}>
              Review & Create API
              <Tooltip title="Review your API configuration before creating">
                <HelpOutlineIcon fontSize="small" sx={{ ml: 1, color: 'text.secondary' }} />
              </Tooltip>
            </Typography>
            
            <Grid container spacing={3}>
              {/* Summary */}
              <Grid size={{xs: 12, md: 6}} xs={12} md={6}>
                <Paper sx={{ p: 3, height: '100%' }}>
                  <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 3 }}>
                    API Summary
                  </Typography>
                  
                  <Stack spacing={2}>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Name
                      </Typography>
                      <Typography variant="body1">{formData.name}</Typography>
                    </Box>
                    
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Endpoint
                      </Typography>
                      <Typography variant="body1" fontFamily="monospace">
                        {formData.endpoint}
                      </Typography>
                    </Box>
                    
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Description
                      </Typography>
                      <Typography variant="body1">
                        {formData.description || 'No description provided'}
                      </Typography>
                    </Box>
                    
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Data Source
                      </Typography>
                      <Typography variant="body1">
                        {selectedDataSource?.name} ({selectedDataSource?.type})
                      </Typography>
                    </Box>
                    
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Primary Table
                      </Typography>
                      <Typography variant="body1">
                        {formData.primaryTable} ({formData.primaryKey})
                      </Typography>
                    </Box>
                    
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Selected Fields
                      </Typography>
                      <Typography variant="body1">
                        {formData.selectedFields.length} fields
                      </Typography>
                    </Box>
                    
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Filters
                      </Typography>
                      <Typography variant="body1">
                        {formData.filters.length} filter(s)
                      </Typography>
                    </Box>
                    
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Joins
                      </Typography>
                      <Typography variant="body1">
                        {formData.joins.length} join(s)
                      </Typography>
                    </Box>
                  </Stack>
                </Paper>
              </Grid>

              {/* Preview */}
              <Grid size={{xs: 12, md: 6}} xs={12} md={6}>
                <Paper sx={{ p: 3, height: '100%' }}>
                  <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 2 }}>
                    Generated Query Preview
                  </Typography>
                  
                  {previewQuery ? (
                    <Paper
                      variant="outlined"
                      sx={{
                        p: 2,
                        backgroundColor: isDark ? '#1a202c' : '#f8fafc',
                        fontFamily: 'monospace',
                        fontSize: '0.875rem',
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-word',
                        maxHeight: 300,
                        overflow: 'auto',
                      }}
                    >
                      {previewQuery}
                    </Paper>
                  ) : (
                    <Box sx={{ textAlign: 'center', py: 4 }}>
                      <PreviewIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                      <Typography color="text.secondary">
                        Preview will be generated here
                      </Typography>
                    </Box>
                  )}
                  
                  <Alert severity="info" sx={{ mt: 3 }}>
                    <Typography variant="body2">
                      This query will be executed when your API endpoint is called. Parameters will be injected based on filter configuration.
                    </Typography>
                  </Alert>
                </Paper>
              </Grid>
            </Grid>
          </Box>
        );

      default:
        return null;
    }
  };

  return (
    <DashboardLayout title="Create New API">
      <Container maxWidth="xl" sx={{ py: 4 }}>
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              color: isDark ? '#ffffff' : getPrimaryColor(900),
              mb: 1,
            }}
          >
            Create New API
          </Typography>
          <Typography
            variant="body1"
            sx={{
              color: isDark ? '#a0aec0' : '#64748b',
            }}
          >
            Build a custom API endpoint from your data sources
          </Typography>
        </Box>

        {/* Stepper */}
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
          <Stepper activeStep={activeStep} alternativeLabel>
            {steps.map((label, index) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
        </Paper>

        {/* Step Content */}
        <Paper
          sx={{
            p: { xs: 2, md: 4 },
            mb: 4,
            borderRadius: '16px',
            minHeight: 400,
            background: isDark
              ? 'linear-gradient(180deg, #112240 0%, #0a1929 100%)'
              : 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)',
            border: `1px solid ${alpha(isDark ? '#2d3748' : '#e2e8f0', 0.5)}`,
          }}
        >
          {getStepContent(activeStep)}
        </Paper>

        {/* Navigation Buttons */}
        <Stack direction="row" justifyContent="space-between" spacing={2}>
          <Button
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            onClick={handleBack}
            disabled={activeStep === 0}
          >
            Back
          </Button>
          
          <Stack direction="row" spacing={2}>
            {activeStep === steps.length - 1 ? (
              <Button
                variant="contained"
                onClick={handleSubmit}
                sx={{
                  px: 4,
                  py: 1.2,
                  borderRadius: '12px',
                  background: getGradient('accent'),
                  color: '#ffffff',
                  fontWeight: 600,
                }}
              >
                Create API
              </Button>
            ) : (
              <Button
                variant="contained"
                endIcon={<ArrowForwardIcon />}
                onClick={handleNext}
                sx={{
                  px: 4,
                  py: 1.2,
                  borderRadius: '12px',
                  background: getGradient('accent'),
                  color: '#ffffff',
                  fontWeight: 600,
                }}
              >
                Continue
              </Button>
            )}
          </Stack>
        </Stack>
      </Container>
    </DashboardLayout>
  );
}