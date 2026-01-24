import { useState } from "react";
import { useThemeMode } from "../../../theme/ThemeModeContext";
import { 
  Box, 
  Button, 
  Dialog, 
  DialogContent, 
  Stepper, 
  Step, 
  StepLabel, 
  Stack, 
  Typography, 
  TextField, 
  InputAdornment, 
  IconButton,
  Paper,
  alpha,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Grid
} from "@mui/material";
import { getPrimaryColor, getGradient } from "../../../theme/tokens";
import PostgresIcon from '@mui/icons-material/Storage';
import MySqlIcon from '@mui/icons-material/TableBar';
import OracleIcon from '@mui/icons-material/Dns';
import SqlServerIcon from '@mui/icons-material/Storage';
import SqliteIcon from '@mui/icons-material/SdStorage';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

const databaseTypes = [
  { value: 'postgresql', label: 'PostgreSQL', icon: <PostgresIcon />, color: '#336791' },
  { value: 'mysql', label: 'MySQL', icon: <MySqlIcon />, color: '#00758f' },
  { value: 'oracle', label: 'Oracle', icon: <OracleIcon />, color: '#f80000' },
  { value: 'sqlserver', label: 'MS SQL Server', icon: <SqlServerIcon />, color: '#CC2927' },
  { value: 'sqlite', label: 'SQLite', icon: <SqliteIcon />, color: '#003B57' },
];

const steps = ['Select Database', 'Connection Details', 'Review & Connect'];

export default function AddDataSourceDialog({ open, onClose, onSave }) {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';
  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState({
    type: 'postgresql',
    name: '',
    host: '',
    port: '',
    database: '',
    username: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const getPortPlaceholder = (type) => {
    const ports = {
      postgresql: '5432',
      mysql: '3306',
      oracle: '1521',
      sqlserver: '1433',
      sqlite: '',
    };
    return ports[type] || '';
  };

  const handleNext = () => {
    if (activeStep === steps.length - 1) {
      handleSubmit();
    } else {
      setActiveStep((prevStep) => prevStep + 1);
    }
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await onSave(formData);
      onClose();
      setActiveStep(0);
      setFormData({
        type: 'postgresql',
        name: '',
        host: '',
        port: '',
        database: '',
        username: '',
        password: '',
      });
    } catch (error) {
      console.error('Failed to save data source:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Stack spacing={4}>
            <Box textAlign="center">
              <Typography
                variant="h5"
                sx={{
                  fontWeight: 700,
                  color: isDark ? '#ffffff' : getPrimaryColor(900),
                  mb: 1,
                }}
              >
                Select Database Type
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  color: isDark ? '#a0aec0' : '#64748b',
                }}
              >
                Choose the type of database you want to connect
              </Typography>
            </Box>

            <Grid container spacing={2}>
              {databaseTypes.map((dbType) => {
                const isSelected = formData.type === dbType.value;
                return (
                  <Grid item xs={6} key={dbType.value}>
                    <Paper
                      elevation={isSelected ? 4 : 0}
                      onClick={() => handleChange({ target: { name: 'type', value: dbType.value } })}
                      sx={{
                        p: 3,
                        borderRadius: '16px',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        background: isSelected
                          ? alpha(dbType.color, 0.1)
                          : isDark
                          ? alpha('#ffffff', 0.05)
                          : '#ffffff',
                        border: `2px solid ${isSelected ? dbType.color : alpha(isDark ? '#2d3748' : '#e2e8f0', 0.5)}`,
                        '&:hover': {
                          transform: 'translateY(-4px)',
                          borderColor: dbType.color,
                          background: alpha(dbType.color, 0.05),
                        },
                        position: 'relative',
                        overflow: 'hidden',
                      }}
                    >
                      {isSelected && (
                        <CheckCircleIcon
                          sx={{
                            position: 'absolute',
                            top: 12,
                            right: 12,
                            color: dbType.color,
                          }}
                        />
                      )}
                      <Stack spacing={2} alignItems="center">
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: 56,
                            height: 56,
                            borderRadius: '12px',
                            background: isSelected
                              ? alpha(dbType.color, 0.2)
                              : alpha(dbType.color, 0.1),
                            color: dbType.color,
                          }}
                        >
                          {dbType.icon}
                        </Box>
                        <Typography
                          variant="h6"
                          sx={{
                            fontWeight: 600,
                            color: isDark ? '#ffffff' : getPrimaryColor(900),
                          }}
                        >
                          {dbType.label}
                        </Typography>
                        <Chip
                          label={formData.type === 'sqlite' && dbType.value === 'sqlite' ? 'File-based' : 'Server'}
                          size="small"
                          sx={{
                            background: alpha(dbType.color, 0.1),
                            color: dbType.color,
                            fontWeight: 500,
                          }}
                        />
                      </Stack>
                    </Paper>
                  </Grid>
                );
              })}
            </Grid>

            <Box>
              <Typography
                variant="body2"
                sx={{
                  color: isDark ? '#718096' : '#94a3b8',
                  mb: 1,
                }}
              >
                Display Name
              </Typography>
              <TextField
                fullWidth
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g., Production Database"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '12px',
                    background: isDark ? alpha('#ffffff', 0.05) : '#ffffff',
                    borderColor: isDark ? '#2d3748' : '#e2e8f0',
                    '&:hover': {
                      borderColor: getPrimaryColor(500),
                    },
                    '&.Mui-focused': {
                      borderColor: getPrimaryColor(500),
                      boxShadow: `0 0 0 3px ${alpha(getPrimaryColor(500), 0.2)}`,
                    },
                  },
                }}
              />
            </Box>
          </Stack>
        );

      case 1:
        const selectedDbType = databaseTypes.find(db => db.value === formData.type);
        return (
          <Stack spacing={3}>
            <Box textAlign="center">
              <Typography
                variant="h5"
                sx={{
                  fontWeight: 700,
                  color: isDark ? '#ffffff' : getPrimaryColor(900),
                  mb: 1,
                }}
              >
                Connection Details
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  color: isDark ? '#a0aec0' : '#64748b',
                }}
              >
                Enter the connection details for your {selectedDbType?.label} database
              </Typography>
            </Box>

            {formData.type !== 'sqlite' ? (
              <>
                <TextField
                  fullWidth
                  name="host"
                  label="Host"
                  value={formData.host}
                  onChange={handleChange}
                  placeholder="e.g., localhost or 192.168.1.100"
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '12px',
                      background: isDark ? alpha('#ffffff', 0.05) : '#ffffff',
                      borderColor: isDark ? '#2d3748' : '#e2e8f0',
                      '&:hover': {
                        borderColor: getPrimaryColor(500),
                      },
                      '&.Mui-focused': {
                        borderColor: getPrimaryColor(500),
                        boxShadow: `0 0 0 3px ${alpha(getPrimaryColor(500), 0.2)}`,
                      },
                    },
                  }}
                />

                <TextField
                  fullWidth
                  name="port"
                  label="Port"
                  type="number"
                  value={formData.port}
                  onChange={handleChange}
                  placeholder={getPortPlaceholder(formData.type)}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '12px',
                      background: isDark ? alpha('#ffffff', 0.05) : '#ffffff',
                      borderColor: isDark ? '#2d3748' : '#e2e8f0',
                      '&:hover': {
                        borderColor: getPrimaryColor(500),
                      },
                      '&.Mui-focused': {
                        borderColor: getPrimaryColor(500),
                        boxShadow: `0 0 0 3px ${alpha(getPrimaryColor(500), 0.2)}`,
                      },
                    },
                  }}
                />

                <TextField
                  fullWidth
                  name="database"
                  label="Database Name"
                  value={formData.database}
                  onChange={handleChange}
                  placeholder="e.g., mydatabase"
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '12px',
                      background: isDark ? alpha('#ffffff', 0.05) : '#ffffff',
                      borderColor: isDark ? '#2d3748' : '#e2e8f0',
                      '&:hover': {
                        borderColor: getPrimaryColor(500),
                      },
                      '&.Mui-focused': {
                        borderColor: getPrimaryColor(500),
                        boxShadow: `0 0 0 3px ${alpha(getPrimaryColor(500), 0.2)}`,
                      },
                    },
                  }}
                />

                <TextField
                  fullWidth
                  name="username"
                  label="Username"
                  value={formData.username}
                  onChange={handleChange}
                  placeholder="e.g., admin"
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '12px',
                      background: isDark ? alpha('#ffffff', 0.05) : '#ffffff',
                      borderColor: isDark ? '#2d3748' : '#e2e8f0',
                      '&:hover': {
                        borderColor: getPrimaryColor(500),
                      },
                      '&.Mui-focused': {
                        borderColor: getPrimaryColor(500),
                        boxShadow: `0 0 0 3px ${alpha(getPrimaryColor(500), 0.2)}`,
                      },
                    },
                  }}
                />

                <TextField
                  fullWidth
                  name="password"
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={handleChange}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => setShowPassword(!showPassword)}
                          edge="end"
                          sx={{ color: getPrimaryColor(500) }}
                        >
                          {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '12px',
                      background: isDark ? alpha('#ffffff', 0.05) : '#ffffff',
                      borderColor: isDark ? '#2d3748' : '#e2e8f0',
                      '&:hover': {
                        borderColor: getPrimaryColor(500),
                      },
                      '&.Mui-focused': {
                        borderColor: getPrimaryColor(500),
                        boxShadow: `0 0 0 3px ${alpha(getPrimaryColor(500), 0.2)}`,
                      },
                    },
                  }}
                />
              </>
            ) : (
              <TextField
                fullWidth
                name="database"
                label="Database File Path"
                value={formData.database}
                onChange={handleChange}
                placeholder="e.g., /path/to/database.db or C:\data\database.db"
                multiline
                rows={2}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '12px',
                    background: isDark ? alpha('#ffffff', 0.05) : '#ffffff',
                    borderColor: isDark ? '#2d3748' : '#e2e8f0',
                    '&:hover': {
                      borderColor: getPrimaryColor(500),
                    },
                    '&.Mui-focused': {
                      borderColor: getPrimaryColor(500),
                      boxShadow: `0 0 0 3px ${alpha(getPrimaryColor(500), 0.2)}`,
                    },
                  },
                }}
              />
            )}
          </Stack>
        );

      case 2:
        const selectedType = databaseTypes.find(db => db.value === formData.type);
        return (
          <Stack spacing={4}>
            <Box textAlign="center">
              <Typography
                variant="h5"
                sx={{
                  fontWeight: 700,
                  color: isDark ? '#ffffff' : getPrimaryColor(900),
                  mb: 1,
                }}
              >
                Review Connection
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  color: isDark ? '#a0aec0' : '#64748b',
                }}
              >
                Verify your connection details before connecting
              </Typography>
            </Box>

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
              <Stack spacing={3}>
                <Stack direction="row" spacing={2} alignItems="center">
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 56,
                      height: 56,
                      borderRadius: '12px',
                      background: alpha(selectedType?.color || getPrimaryColor(500), 0.1),
                      color: selectedType?.color || getPrimaryColor(500),
                    }}
                  >
                    {selectedType?.icon}
                  </Box>
                  <Box>
                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: 600,
                        color: isDark ? '#ffffff' : getPrimaryColor(900),
                      }}
                    >
                      {formData.name || 'Unnamed Connection'}
                    </Typography>
                    <Chip
                      label={selectedType?.label}
                      size="small"
                      sx={{
                        background: alpha(selectedType?.color || getPrimaryColor(500), 0.1),
                        color: selectedType?.color || getPrimaryColor(500),
                        fontWeight: 500,
                      }}
                    />
                  </Box>
                </Stack>

                <Stack spacing={2}>
                  {formData.type !== 'sqlite' ? (
                    <>
                      <DetailRow label="Host" value={formData.host} />
                      <DetailRow label="Port" value={formData.port || getPortPlaceholder(formData.type)} />
                      <DetailRow label="Database" value={formData.database} />
                      <DetailRow label="Username" value={formData.username} />
                      <DetailRow label="Password" value="••••••••" />
                    </>
                  ) : (
                    <DetailRow label="Database File" value={formData.database} />
                  )}
                </Stack>
              </Stack>
            </Paper>

            <Box
              sx={{
                p: 2,
                borderRadius: '12px',
                background: alpha('#10b981', 0.1),
                border: `1px solid ${alpha('#10b981', 0.2)}`,
              }}
            >
              <Stack direction="row" spacing={1} alignItems="center">
                <CheckCircleIcon sx={{ color: '#10b981' }} />
                <Typography
                  variant="body2"
                  sx={{
                    color: '#10b981',
                    fontWeight: 500,
                  }}
                >
                  Your connection details are encrypted and stored securely
                </Typography>
              </Stack>
            </Box>
          </Stack>
        );

      default:
        return null;
    }
  };

  const DetailRow = ({ label, value }) => (
    <Stack direction="row" justifyContent="space-between" alignItems="center">
      <Typography
        variant="body2"
        sx={{
          color: isDark ? '#a0aec0' : '#64748b',
          fontWeight: 500,
        }}
      >
        {label}:
      </Typography>
      <Typography
        variant="body2"
        sx={{
          fontWeight: 600,
          color: isDark ? '#ffffff' : getPrimaryColor(900),
          maxWidth: '60%',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {value}
      </Typography>
    </Stack>
  );

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: '24px',
          background: isDark
            ? 'linear-gradient(180deg, #0a1929 0%, #112240 100%)'
            : 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)',
          border: `1px solid ${alpha(isDark ? '#2d3748' : '#e2e8f0', 0.5)}`,
          boxShadow: `0 20px 60px ${alpha(isDark ? '#000000' : getPrimaryColor(500), 0.15)}`,
          overflow: 'hidden',
          position: 'relative',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '4px',
            background: getGradient('accent'),
          },
        },
      }}
    >
      <DialogContent sx={{ p: 0 }}>
        {/* Stepper Header */}
        <Box sx={{ p: 4, pb: 3 }}>
          <Stepper activeStep={activeStep} alternativeLabel>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel
                  sx={{
                    '& .MuiStepLabel-label': {
                      color: isDark ? '#a0aec0' : '#64748b',
                      fontWeight: 500,
                      '&.Mui-active': {
                        color: getPrimaryColor(500),
                        fontWeight: 600,
                      },
                      '&.Mui-completed': {
                        color: '#10b981',
                        fontWeight: 600,
                      },
                    },
                    '& .MuiStepIcon-root': {
                      color: isDark ? '#2d3748' : '#e2e8f0',
                      '&.Mui-active': {
                        color: getPrimaryColor(500),
                      },
                      '&.Mui-completed': {
                        color: '#10b981',
                      },
                    },
                  }}
                >
                  {label}
                </StepLabel>
              </Step>
            ))}
          </Stepper>
        </Box>

        {/* Content Area */}
        <Box sx={{ p: 4, pt: 0 }}>
          {renderStepContent(activeStep)}
        </Box>

        {/* Action Buttons */}
        <Box
          sx={{
            p: 4,
            pt: 0,
            borderTop: `1px solid ${alpha(isDark ? '#2d3748' : '#e2e8f0', 0.3)}`,
          }}
        >
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Button
              onClick={activeStep === 0 ? onClose : handleBack}
              startIcon={activeStep === 0 ? null : <ArrowBackIcon />}
              sx={{
                color: isDark ? '#a0aec0' : '#64748b',
                fontWeight: 600,
                '&:hover': {
                  background: alpha(isDark ? '#ffffff' : getPrimaryColor(500), 0.05),
                },
              }}
            >
              {activeStep === 0 ? 'Cancel' : 'Back'}
            </Button>

            <Button
              onClick={handleNext}
              endIcon={activeStep === steps.length - 1 ? null : <ArrowForwardIcon />}
              variant="contained"
              disabled={isSubmitting || (activeStep === 0 && !formData.name.trim())}
              sx={{
                px: 4,
                py: 1.2,
                borderRadius: '12px',
                background: getGradient('accent'),
                color: '#ffffff',
                fontWeight: 700,
                fontSize: '1rem',
                textTransform: 'none',
                boxShadow: `0 6px 20px ${alpha(getPrimaryColor(500), 0.3)}`,
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: `0 10px 30px ${alpha(getPrimaryColor(500), 0.4)}`,
                  background: 'linear-gradient(135deg, #4db5ff 0%, #0077e6 100%)',
                },
                '&:disabled': {
                  opacity: 0.5,
                },
              }}
            >
              {isSubmitting
                ? 'Connecting...'
                : activeStep === steps.length - 1
                ? 'Connect Database'
                : 'Continue'}
            </Button>
          </Stack>
        </Box>
      </DialogContent>
    </Dialog>
  );
}