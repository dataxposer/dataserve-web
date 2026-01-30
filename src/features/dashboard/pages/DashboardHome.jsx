import {
  Box,
  Container,
  Grid,
  Paper,
  Typography,
  Stack,
  Button,
  Card,
  CardContent,
  alpha,
  Chip,
} from '@mui/material';
import DashboardLayout from './DashboardLayout';
import ApiIcon from '@mui/icons-material/Api';
import StorageIcon from '@mui/icons-material/Storage';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import PeopleIcon from '@mui/icons-material/People';
import AddIcon from '@mui/icons-material/Add';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { useNavigate } from 'react-router-dom';
import { useThemeMode } from '../../../theme/ThemeModeContext';
import { getPrimaryColor, getGradient } from '../../../theme/tokens';

function StatCard({ title, value, change, icon, color }) {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';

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
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                color: color,
                mb: 1,
              }}
            >
              {value}
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: isDark ? '#a0aec0' : '#64748b',
                fontWeight: 500,
              }}
            >
              {title}
            </Typography>
            {change && (
              <Chip
                label={change}
                size="small"
                icon={<TrendingUpIcon sx={{ fontSize: '14px !important' }} />}
                sx={{
                  mt: 1,
                  background: alpha('#10b981', 0.2),
                  color: '#10b981',
                  fontWeight: 600,
                  fontSize: '0.75rem',
                }}
              />
            )}
          </Box>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 48,
              height: 48,
              borderRadius: '12px',
              background: alpha(color, 0.1),
              color: color,
            }}
          >
            {icon}
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}

export default function DashboardHome() {
  const { mode } = useThemeMode();
  const navigate = useNavigate();
  const isDark = mode === 'dark';
  const hasOrg = localStorage.getItem('current_org');

  const stats = [
    {
      title: 'Active APIs',
      value: '24',
      change: '+12%',
      icon: <ApiIcon />,
      color: getPrimaryColor(500),
    },
    {
      title: 'Data Sources',
      value: '8',
      change: '+3',
      icon: <StorageIcon />,
      color: '#8b5cf6',
    },
    {
      title: 'Team Members',
      value: '12',
      change: '+2',
      icon: <PeopleIcon />,
      color: '#10b981',
    },
    {
      title: 'API Calls (24h)',
      value: '1.2M',
      change: '+24%',
      icon: <TrendingUpIcon />,
      color: '#f59e0b',
    },
  ];

  if (!hasOrg) {
    return (
      <DashboardLayout title="Welcome">
        <Box
          sx={{
            width: '100%',
            maxWidth: '100%',
            overflowX: 'hidden',
            px: { xs: 2, sm: 3 },
          }}
        >
          <Container maxWidth="sm" sx={{ width: '100%', px: { xs: 0, sm: 2 } }}>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: 'calc(100vh - 200px)',
                textAlign: 'center',
                width: '100%',
                maxWidth: '100%',
              }}
            >
              <Box
                sx={{
                  width: 120,
                  height: 120,
                  borderRadius: '50%',
                  background: alpha(getPrimaryColor(500), 0.1),
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mb: 4,
                }}
              >
                <StorageIcon sx={{ fontSize: 48, color: getPrimaryColor(500) }} />
              </Box>
              
              <Typography
                variant="h5"
                sx={{
                  fontWeight: 700,
                  mb: 2,
                  color: isDark ? '#ffffff' : getPrimaryColor(900),
                  fontSize: { xs: '1.5rem', sm: '2rem' }, // Responsive font size
                  lineHeight: 1.3,
                  wordBreak: 'break-word', // Allow word breaking
                  width: '100%',
                  maxWidth: '100%',
                  px: 1, // Small padding to prevent edge overflow
                }}
              >
                Welcome to DataServe!
              </Typography>
              <Typography
                variant="h6"
                sx={{
                  color: isDark ? '#a0aec0' : '#64748b',
                  fontWeight: 400,
                  mb: 4,
                  maxWidth: '100%',
                  width: '100%',
                  fontSize: { xs: '1rem', sm: '1.25rem' },
                  lineHeight: 1.5,
                  px: { xs: 1, sm: 0 },
                  wordBreak: 'break-word',
                }}
              >
                Before you can start building APIs, you need to create or join an organization.
                Organizations help you manage team access, billing, and data sources.
              </Typography>

              <Stack 
                direction={{ xs: 'column', sm: 'row' }} 
                spacing={2}
                sx={{ 
                  width: '100%',
                  maxWidth: { xs: '100%', sm: 'auto' },
                }}
              >
                <Button
                  variant="contained"
                  size="large"
                  startIcon={<AddIcon />}
                  onClick={() => navigate('/dashboard/create-organization')}
                  sx={{
                    px: { xs: 3, sm: 4 },
                    py: 1.5,
                    borderRadius: '12px',
                    background: getGradient('accent'),
                    color: '#ffffff',
                    fontWeight: 600,
                    fontSize: '1rem',
                    width: { xs: '100%', sm: 'auto' },
                    '&:hover': {
                      background: 'linear-gradient(135deg, #4db5ff 0%, #0077e6 100%)',
                    },
                  }}
                >
                  Create Organization
                </Button>
                
                <Button
                  variant="outlined"
                  size="large"
                  endIcon={<ArrowForwardIcon />}
                  onClick={() => navigate('/dashboard/join-organization')}
                  sx={{
                    px: { xs: 3, sm: 4 },
                    py: 1.5,
                    borderRadius: '12px',
                    border: `2px solid ${getPrimaryColor(500)}`,
                    color: getPrimaryColor(500),
                    fontWeight: 600,
                    fontSize: '1rem',
                    width: { xs: '100%', sm: 'auto' },
                    '&:hover': {
                      background: alpha(getPrimaryColor(500), 0.1),
                      borderColor: getPrimaryColor(600),
                    },
                  }}
                >
                  Join Organization
                </Button>
              </Stack>
            </Box>
          </Container>
        </Box>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Dashboard">
      <Box sx={{ width: '100%', maxWidth: '100%', overflowX: 'hidden' }}>
        <Container maxWidth="xl" sx={{ width: '100%', px: { xs: 0, sm: 2 } }}>
          {/* Header */}
          <Box sx={{ mb: 4, px: { xs: 1, sm: 0 } }}>
            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={2}>
              <Box sx={{ width: '100%' }}>
                <Typography
                  variant="body1"
                  sx={{
                    fontWeight: 800,
                    color: isDark ? '#ffffff' : getPrimaryColor(900),
                    mb: 1,
                    fontSize: { xs: '1.75rem', sm: '2.25rem' },
                    wordBreak: 'break-word',
                  }}
                >
                  Dashboard
                </Typography>
                <Typography
                  variant="body1"
                  sx={{
                    color: isDark ? '#a0aec0' : '#64748b',
                    wordBreak: 'break-word',
                  }}
                >
                  Welcome back! Here's what's happening with your APIs today.
                </Typography>
              </Box>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => navigate('/dashboard/create-api')}
                sx={{
                  px: 3,
                  py: 1.2,
                  borderRadius: '12px',
                  background: getGradient('accent'),
                  color: '#ffffff',
                  fontWeight: 600,
                  width: { xs: '100%', sm: 'auto' },
                  '&:hover': {
                    background: 'linear-gradient(135deg, #4db5ff 0%, #0077e6 100%)',
                  },
                }}
              >
                New API
              </Button>
            </Stack>
          </Box>

          {/* Stats Grid */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            {stats.map((stat, index) => (
              <Grid size={{xs: 12, sm: 6, lg: 3}} key={index}>
                <StatCard {...stat} />
              </Grid>
            ))}
          </Grid>

          {/* Recent Activity */}
          <Paper
            sx={{
              p: 3,
              borderRadius: '16px',
              background: isDark
                ? 'linear-gradient(180deg, #112240 0%, #0a1929 100%)'
                : 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)',
              border: `1px solid ${alpha(isDark ? '#2d3748' : '#e2e8f0', 0.5)}`,
              width: '100%',
              maxWidth: '100%',
              overflowX: 'hidden',
            }}
          >
            <Typography
              variant="h6"
              sx={{
                fontWeight: 600,
                color: isDark ? '#ffffff' : getPrimaryColor(900),
                mb: 3,
                wordBreak: 'break-word',
              }}
            >
              Recent Activity
            </Typography>
            
            <Stack spacing={2}>
              {[
                { action: 'Created new API endpoint', time: '2 hours ago', user: 'You' },
                { action: 'Connected PostgreSQL database', time: 'Yesterday', user: 'Alex Johnson' },
                { action: 'Team member joined', time: '2 days ago', user: 'Sarah Wilson' },
                { action: 'API usage limit increased', time: '3 days ago', user: 'System' },
              ].map((activity, index) => (
                <Box
                  key={index}
                  sx={{
                    display: 'flex',
                    flexDirection: { xs: 'column', sm: 'row' },
                    alignItems: { xs: 'flex-start', sm: 'center' },
                    justifyContent: 'space-between',
                    p: 2,
                    borderRadius: '8px',
                    background: isDark ? alpha('#ffffff', 0.03) : alpha(getPrimaryColor(500), 0.03),
                    '&:hover': {
                      background: isDark ? alpha('#ffffff', 0.05) : alpha(getPrimaryColor(500), 0.05),
                    },
                    width: '100%',
                  }}
                >
                  <Box sx={{ width: '100%', mb: { xs: 1, sm: 0 } }}>
                    <Typography
                      variant="body1"
                      sx={{
                        fontWeight: 500,
                        color: isDark ? '#e2e8f0' : '#0f172a',
                        mb: 0.5,
                        wordBreak: 'break-word',
                      }}
                    >
                      {activity.action}
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{
                        color: isDark ? '#718096' : '#94a3b8',
                      }}
                    >
                      By {activity.user}
                    </Typography>
                  </Box>
                  <Chip
                    label={activity.time}
                    size="small"
                    sx={{
                      background: isDark ? alpha('#ffffff', 0.1) : alpha(getPrimaryColor(500), 0.1),
                      color: isDark ? '#a0aec0' : getPrimaryColor(500),
                      fontWeight: 500,
                      alignSelf: { xs: 'flex-start', sm: 'center' },
                    }}
                  />
                </Box>
              ))}
            </Stack>
          </Paper>
        </Container>
      </Box>
    </DashboardLayout>
  );
}