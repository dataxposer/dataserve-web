import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  IconButton,
  Stack,
  alpha,
  Tooltip,
  Grid,
} from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import RefreshIcon from '@mui/icons-material/Refresh';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { useState } from 'react';
import { useThemeMode } from '../../../theme/ThemeModeContext';
import { getPrimaryColor } from '../../../theme/tokens';

const APICard = ({ api, onEdit, onDelete, onRefresh, onCopyURL }) => {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';
  const [menuOpen, setMenuOpen] = useState(false);

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return '#10b981';
      case 'inactive': return '#6b7280';
      case 'maintenance': return '#f59e0b';
      default: return getPrimaryColor(500);
    }
  };

  const getMethodColor = (method) => {
    switch (method) {
      case 'REST': return getPrimaryColor(500);
      case 'GraphQL': return '#e535ab';
      case 'WebSocket': return '#f59e0b';
      default: return '#6b7280';
    }
  };

  return (
    <Card
      sx={{
        borderRadius: '16px',
        background: isDark
          ? 'linear-gradient(180deg, #112240 0%, #0a1929 100%)'
          : 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)',
        border: `1px solid ${alpha(isDark ? '#2d3748' : '#e2e8f0', 0.5)}`,
        height: '100%',
        transition: 'all 0.2s ease',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: isDark
            ? '0 8px 32px rgba(0, 0, 0, 0.3)'
            : '0 8px 32px rgba(0, 119, 230, 0.1)',
          borderColor: getPrimaryColor(300),
        },
      }}
    >
      <CardContent sx={{ p: 3 }}>
        {/* Header */}
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 2 }}>
          <Box>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                color: isDark ? '#ffffff' : getPrimaryColor(900),
                mb: 0.5,
              }}
            >
              {api.name}
            </Typography>
            <Stack direction="row" spacing={1} alignItems="center">
              <Chip
                label={api.status}
                size="small"
                sx={{
                  background: alpha(getStatusColor(api.status), 0.1),
                  color: getStatusColor(api.status),
                  fontWeight: 600,
                  fontSize: '0.75rem',
                  height: 24,
                }}
              />
              <Chip
                label={api.method}
                size="small"
                variant="outlined"
                sx={{
                  borderColor: getMethodColor(api.method),
                  color: getMethodColor(api.method),
                  fontWeight: 500,
                  fontSize: '0.75rem',
                  height: 24,
                }}
              />
            </Stack>
          </Box>
          <Box>
            <IconButton
              size="small"
              onClick={() => onCopyURL(api.url)}
              sx={{ mr: 0.5 }}
            >
              <ContentCopyIcon fontSize="small" />
            </IconButton>
            <IconButton
              size="small"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <MoreVertIcon fontSize="small" />
            </IconButton>
            {menuOpen && (
              <Box
                sx={{
                  position: 'absolute',
                  right: 16,
                  top: 40,
                  background: isDark ? '#1e293b' : '#ffffff',
                  borderRadius: '8px',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
                  zIndex: 1000,
                  minWidth: 120,
                  border: `1px solid ${alpha(isDark ? '#2d3748' : '#e2e8f0', 0.5)}`,
                }}
              >
                <IconButton
                  onClick={() => {
                    onEdit(api.id);
                    setMenuOpen(false);
                  }}
                  sx={{ width: '100%', justifyContent: 'flex-start', px: 2 }}
                >
                  <EditIcon fontSize="small" sx={{ mr: 1 }} />
                  Edit
                </IconButton>
                <IconButton
                  onClick={() => {
                    onRefresh(api.id);
                    setMenuOpen(false);
                  }}
                  sx={{ width: '100%', justifyContent: 'flex-start', px: 2 }}
                >
                  <RefreshIcon fontSize="small" sx={{ mr: 1 }} />
                  Refresh
                </IconButton>
                <IconButton
                  onClick={() => {
                    onDelete(api.id);
                    setMenuOpen(false);
                  }}
                  sx={{ width: '100%', justifyContent: 'flex-start', px: 2, color: '#ef4444' }}
                >
                  <DeleteIcon fontSize="small" sx={{ mr: 1 }} />
                  Delete
                </IconButton>
              </Box>
            )}
          </Box>
        </Stack>

        {/* Description */}
        <Typography
          variant="body2"
          sx={{
            color: isDark ? '#a0aec0' : '#64748b',
            mb: 3,
            height: 40,
            overflow: 'hidden',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
          }}
        >
          {api.description}
        </Typography>

        {/* URL */}
        <Box
          sx={{
            mb: 3,
            p: 1.5,
            borderRadius: '8px',
            background: isDark ? alpha('#ffffff', 0.05) : '#f1f5f9',
          }}
        >
          <Typography
            variant="caption"
            sx={{
              color: isDark ? '#a0aec0' : '#64748b',
              fontWeight: 500,
              display: 'block',
              mb: 0.5,
            }}
          >
            Endpoint
          </Typography>
          <Typography
            variant="body2"
            sx={{
              fontFamily: 'monospace',
              color: getPrimaryColor(600),
              fontWeight: 500,
              wordBreak: 'break-all',
            }}
          >
            {api.url}
          </Typography>
        </Box>

        {/* Stats */}
        <Grid container spacing={2}>
          <Grid size={{xs: 6}}>
            <Box>
              <Typography
                variant="caption"
                sx={{
                  color: isDark ? '#a0aec0' : '#64748b',
                  fontWeight: 500,
                  display: 'block',
                }}
              >
                Requests
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  fontWeight: 700,
                  color: isDark ? '#ffffff' : getPrimaryColor(900),
                }}
              >
                {api.requests.toLocaleString()}
              </Typography>
            </Box>
          </Grid>
          <Grid size={{xs: 6}}>
            <Box>
              <Typography
                variant="caption"
                sx={{
                  color: isDark ? '#a0aec0' : '#64748b',
                  fontWeight: 500,
                  display: 'block',
                }}
              >
                Success Rate
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  fontWeight: 700,
                  color: api.successRate >= 99.5 ? '#10b981' : '#f59e0b',
                }}
              >
                {api.successRate}%
              </Typography>
            </Box>
          </Grid>
          <Grid size={{xs: 6}}>
            <Box>
              <Typography
                variant="caption"
                sx={{
                  color: isDark ? '#a0aec0' : '#64748b',
                  fontWeight: 500,
                  display: 'block',
                }}
              >
                Avg Response
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  fontWeight: 700,
                  color: isDark ? '#ffffff' : getPrimaryColor(900),
                }}
              >
                {api.avgResponseTime}
              </Typography>
            </Box>
          </Grid>
          <Grid size={{xs: 6}}>
            <Box>
              <Typography
                variant="caption"
                sx={{
                  color: isDark ? '#a0aec0' : '#64748b',
                  fontWeight: 500,
                  display: 'block',
                }}
              >
                Last Used
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  fontWeight: 700,
                  color: isDark ? '#ffffff' : getPrimaryColor(900),
                }}
              >
                {api.lastUsed}
              </Typography>
            </Box>
          </Grid>
        </Grid>

        {/* Footer */}
        <Box
          sx={{
            mt: 2,
            pt: 2,
            borderTop: `1px solid ${alpha(isDark ? '#2d3748' : '#e2e8f0', 0.5)}`,
            display: 'flex',
            justifyContent: 'end',
            alignItems: 'center',
          }}
        >
          
          <Typography
            variant="caption"
            sx={{
              color: isDark ? '#718096' : '#94a3b8',
            }}
          >
            Created {api.createdAt}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};

export default APICard;