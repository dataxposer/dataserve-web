import { useState } from "react";
import { useThemeMode } from "../../../theme/ThemeModeContext";
import PostgresIcon from '@mui/icons-material/Storage';
import MySqlIcon from '@mui/icons-material/TableBar';
import OracleIcon from '@mui/icons-material/Dns';
import SqlServerIcon from '@mui/icons-material/Storage';
import SqliteIcon from '@mui/icons-material/SdStorage';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import { alpha, Box, Button, Card, CardActions, CardContent, Chip, IconButton, Stack, Typography } from "@mui/material";
import { getPrimaryColor } from "../../../theme/tokens";
import { useNavigate } from "react-router-dom";

export default function DataSourceCard({ source, onEdit, onDelete, onTest }) {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const databaseTypes = [
  { value: 'postgresql', label: 'PostgreSQL', icon: <PostgresIcon /> },
  { value: 'mysql', label: 'MySQL', icon: <PostgresIcon /> },
  { value: 'oracle', label: 'Oracle', icon: <PostgresIcon /> },
  { value: 'sqlserver', label: 'MS SQL Server', icon: <PostgresIcon /> },
  { value: 'sqlite', label: 'SQLite', icon: <PostgresIcon /> },
];

  const getTypeIcon = (type) => {
    const dbType = databaseTypes.find(t => t.value === type);
    return dbType ? dbType.icon : <PostgresIcon />;
  };

  const getTypeColor = (type) => {
    const colors = {
      postgresql: '#336791',
      mysql: '#00758f',
      oracle: '#f80000',
      sqlserver: '#CC2927',
      sqlite: '#003B57',
    };
    return colors[type] || getPrimaryColor(500);
  };

  return (
    <Card
      sx={{
        height: '100%',
        background: isDark
          ? 'linear-gradient(180deg, #112240 0%, #0a1929 100%)'
          : 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)',
        border: `1px solid ${alpha(isDark ? '#2d3748' : '#e2e8f0', 0.5)}`,
        borderRadius: '16px',
        transition: 'all 0.3s ease',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: `0 12px 32px ${alpha(isDark ? '#000000' : getPrimaryColor(500), 0.15)}`,
        },
      }}
    >
      <CardContent>
        <Stack spacing={2}>
          {/* Header */}
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 48,
                  height: 48,
                  borderRadius: '12px',
                  background: alpha(getTypeColor(source.type), 0.1),
                  color: getTypeColor(source.type),
                }}
              >
                {getTypeIcon(source.type)}
              </Box>
              <Box>
                <Typography
                  variant="body1"
                  sx={{
                    fontWeight: 600,
                    color: isDark ? '#ffffff' : getPrimaryColor(900),
                    ...(source.name.length > 20 ? { fontSize: '1rem' } : {}),
                  }}
                >
                  {source.name}
                </Typography>
                <Chip
                  label={databaseTypes.find(t => t.value === source.type)?.label || source.type}
                  size="small"
                  sx={{
                    background: alpha(getTypeColor(source.type), 0.1),
                    color: getTypeColor(source.type),
                    fontWeight: 500,
                    mt: 0.5,
                  }}
                />
              </Box>
            </Stack>
            <Chip
              icon={source.status === 'connected' ? <CheckCircleIcon /> : <ErrorIcon />}
              label={source.status}
              size="small"
              sx={{
                background: source.status === 'connected' 
                  ? alpha('#10b981', 0.2) 
                  : alpha('#ef4444', 0.2),
                color: source.status === 'connected' ? '#10b981' : '#ef4444',
                fontWeight: 600,
              }}
            />
          </Stack>

          {/* Connection Details */}
          <Box>
            <Typography
              variant="caption"
              sx={{
                color: isDark ? '#718096' : '#94a3b8',
                fontWeight: 500,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}
            >
              Connection Details
            </Typography>
            <Stack spacing={1} sx={{ mt: 1 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography
                  variant="body2"
                  sx={{ color: isDark ? '#a0aec0' : '#64748b' }}
                >
                  Database Host:
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ 
                    fontWeight: 500,
                    color: isDark ? '#ffffff' : '#0f172a',
                    maxWidth: '60%',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  ****
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography
                  variant="body2"
                  sx={{ color: isDark ? '#a0aec0' : '#64748b' }}
                >
                  Database Name:
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ 
                    fontWeight: 500,
                    color: isDark ? '#ffffff' : '#0f172a',
                    maxWidth: '60%',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {source.database}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography
                  variant="body2"
                  sx={{ color: isDark ? '#a0aec0' : '#64748b' }}
                >
                  Username:
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ 
                    fontWeight: 500,
                    color: isDark ? '#ffffff' : '#0f172a',
                    maxWidth: '60%',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {source.username}
                </Typography>
              </Box>
            </Stack>
          </Box>

          {/* Stats */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-around',
              p: 2,
              borderRadius: '8px',
              background: isDark ? alpha('#ffffff', 0.03) : alpha(getPrimaryColor(500), 0.03),
            }}
          >
            <Box sx={{ textAlign: 'center' }}>
              <Typography
                variant="h5"
                sx={{
                  fontWeight: 700,
                  color: getPrimaryColor(500),
                }}
              >
                {source.apiCount}
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: isDark ? '#a0aec0' : '#64748b',
                }}
              >
                APIs
              </Typography>
            </Box>
            <Box sx={{ textAlign: 'center' }}>
              <Typography
                variant="h5"
                sx={{
                  fontWeight: 700,
                  color: '#8b5cf6',
                }}
              >
                {source.tables}
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: isDark ? '#a0aec0' : '#64748b',
                }}
              >
                Tables
              </Typography>
            </Box>
            <Box sx={{ textAlign: 'center' }}>
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 600,
                  color: isDark ? '#a0aec0' : '#64748b',
                }}
              >
                {source.lastChecked}
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: isDark ? '#a0aec0' : '#64748b',
                }}
              >
                Last Connection made
              </Typography>
            </Box>
          </Box>
        </Stack>
      </CardContent>
      <CardActions sx={{ p: 2, pt: 0 }}>
        <Stack direction="row" spacing={1} sx={{ width: '100%' }}>
          <Button
            size="small"
            startIcon={<VisibilityIcon />}
            onClick={() => navigate('/dashboard/data-sources/' + source.id)}
            sx={{
              flex: 1,
              borderRadius: '8px',
              background: alpha(getPrimaryColor(500), 0.1),
              color: getPrimaryColor(500),
              '&:hover': {
                background: alpha(getPrimaryColor(500), 0.2),
              },
            }}
          >
            View Details
          </Button>
          <Button
            size="small"
            startIcon={<EditIcon />}
            onClick={() => onEdit(source.id)}
            sx={{
              flex: 1,
              borderRadius: '8px',
              background: alpha('#f59e0b', 0.1),
              color: '#f59e0b',
              '&:hover': {
                background: alpha('#f59e0b', 0.2),
              },
            }}
          >
            Edit
          </Button>
          <IconButton
            size="small"
            onClick={() => onDelete(source.id)}
            sx={{
              borderRadius: '8px',
              background: alpha('#ef4444', 0.1),
              color: '#ef4444',
              '&:hover': {
                background: alpha('#ef4444', 0.2),
              },
            }}
          >
            <DeleteIcon />
          </IconButton>
        </Stack>
      </CardActions>
    </Card>
  );
}