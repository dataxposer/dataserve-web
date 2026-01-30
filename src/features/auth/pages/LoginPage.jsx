import {
  Box,
  Container,
  Stack,
  Typography,
  alpha,
} from '@mui/material';
import LockIcon from '@mui/icons-material/Lock';
import SecurityIcon from '@mui/icons-material/Security';
import SpeedIcon from '@mui/icons-material/Speed';
import AuthForm from '../components/AuthForm';
import Navbar from '../../../components/layout/Navbar';
import { useThemeMode } from '../../../theme/ThemeModeContext';
import { getPrimaryColor } from '../../../theme/tokens';

export default function LoginPage() {
  const { mode: themeMode } = useThemeMode();
  const isDark = themeMode === 'dark';

  const features = [
    {
      icon: <LockIcon />,
      title: 'Enterprise Security',
      description: 'High-level encryption and secure access controls',
    },
    {
      icon: <SpeedIcon />,
      title: 'Instant API Generation',
      description: 'Generate REST APIs from your data in seconds',
    },
    {
      icon: <SecurityIcon />,
      title: 'Role-Based Access',
      description: 'Control who can access your data with granular permissions',
    },
  ];

  return (
    <>
      <Navbar />
      
      <Box
        sx={{
          minHeight: 'calc(100vh - 72px)',
          display: 'flex',
          alignItems: 'center',
          background: isDark
            ? 'linear-gradient(180deg, #001433 0%, #0a1929 100%)'
            : 'linear-gradient(180deg, #f8fafc 0%, #e6f7ff 100%)',
          position: 'relative',
          overflow: 'hidden',
          py: { xs: 4, md: 0 },
        }}
      >
        {/* Background Elements */}
        <Box
          sx={{
            position: 'absolute',
            top: '10%',
            left: '10%',
            width: '400px',
            height: '400px',
            background: isDark
              ? `radial-gradient(circle, ${alpha(getPrimaryColor(500), 0.1)} 0%, transparent 70%)`
              : `radial-gradient(circle, ${alpha(getPrimaryColor(200), 0.2)} 0%, transparent 70%)`,
            borderRadius: '50%',
            filter: 'blur(60px)',
            opacity: 0.5,
          }}
        />
        
        <Box
          sx={{
            position: 'absolute',
            bottom: '10%',
            right: '10%',
            width: '300px',
            height: '300px',
            background: isDark
              ? `radial-gradient(circle, ${alpha(getPrimaryColor(400), 0.08)} 0%, transparent 70%)`
              : `radial-gradient(circle, ${alpha(getPrimaryColor(200), 0.15)} 0%, transparent 70%)`,
            borderRadius: '50%',
            filter: 'blur(50px)',
            opacity: 0.4,
          }}
        />

        <Container maxWidth="lg">
          <Stack
            direction={{ xs: 'column', lg: 'row' }}
            spacing={{ xs: 6, lg: 0 }}
            alignItems="center"
            justifyContent="space-between"
          >
            {/* Left Content */}
            <Box sx={{ maxWidth: 500, position: 'relative', zIndex: 1 }}>
              <Typography
                variant="h2"
                sx={{
                  fontWeight: 800,
                  fontSize: { xs: '2.5rem', md: '3.5rem' },
                  lineHeight: 1.1,
                  mb: 3,
                  background: isDark
                    ? `linear-gradient(135deg, #ffffff 0%, ${getPrimaryColor(300)} 100%)`
                    : `linear-gradient(135deg, ${getPrimaryColor(900)} 0%, ${getPrimaryColor(600)} 100%)`,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                Welcome Back to DataServe
              </Typography>
              
              <Typography
                variant="h6"
                sx={{
                  color: isDark ? '#a0aec0' : '#475569',
                  fontWeight: 400,
                  lineHeight: 1.6,
                  mb: 4,
                  fontSize: '1.1rem',
                }}
              >
                Access your dashboard to manage APIs, monitor usage, and connect new data sources instantly.
              </Typography>

              {/* Features List */}
              <Stack spacing={3}>
                {features.map((feature, index) => (
                  <Stack key={index} direction="row" spacing={2} alignItems="flex-start">
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 48,
                        height: 48,
                        borderRadius: '12px',
                        background: alpha(getPrimaryColor(500), 0.1),
                        color: getPrimaryColor(500),
                        flexShrink: 0,
                      }}
                    >
                      {feature.icon}
                    </Box>
                    <Box>
                      <Typography
                        variant="subtitle1"
                        sx={{
                          fontWeight: 600,
                          color: isDark ? '#ffffff' : getPrimaryColor(800),
                          mb: 0.5,
                        }}
                      >
                        {feature.title}
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{
                          color: isDark ? '#a0aec0' : '#64748b',
                        }}
                      >
                        {feature.description}
                      </Typography>
                    </Box>
                  </Stack>
                ))}
              </Stack>
            </Box>

            {/* Right Content - Login Form */}
            <Box sx={{ position: 'relative', zIndex: 1 }}>
              <AuthForm mode="login" />
            </Box>
          </Stack>
        </Container>
      </Box>
    </>
  );
}