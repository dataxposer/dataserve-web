import {
  Box,
  Button,
  Container,
  Stack,
  Typography,
  Chip,
  alpha,
} from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import FeatureFlow from './FeatureFlow';
import { useThemeMode } from '../../theme/ThemeModeContext';
import { getPrimaryColor, getGradient } from '../../theme/tokens';

export default function HeroSection() {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';

  return (
    <Box
      sx={{
        position: 'relative',
        overflow: 'hidden',
        background: isDark
          ? 'linear-gradient(180deg, #0a1929 0%, #001433 100%)'
          : 'linear-gradient(180deg, #f8fafc 0%, #e6f7ff 100%)',
        pt: { xs: 8, md: 12 },
        pb: { xs: 12, md: 16 },
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '100%',
          background: isDark
            ? `radial-gradient(circle at 20% 50%, ${alpha(getPrimaryColor(700), 0.15)} 0%, transparent 50%)`
            : `radial-gradient(circle at 80% 30%, ${alpha(getPrimaryColor(200), 0.3)} 0%, transparent 50%)`,
        },
      }}
    >
      {/* Background Elements */}
      <Box
        sx={{
          position: 'absolute',
          top: '10%',
          left: '5%',
          width: '300px',
          height: '300px',
          background: isDark
            ? `radial-gradient(circle, ${alpha(getPrimaryColor(500), 0.1)} 0%, transparent 70%)`
            : `radial-gradient(circle, ${alpha(getPrimaryColor(300), 0.2)} 0%, transparent 70%)`,
          borderRadius: '50%',
          filter: 'blur(40px)',
          opacity: 0.5,
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          bottom: '10%',
          right: '5%',
          width: '250px',
          height: '250px',
          background: isDark
            ? `radial-gradient(circle, ${alpha(getPrimaryColor(400), 0.08)} 0%, transparent 70%)`
            : `radial-gradient(circle, ${alpha(getPrimaryColor(200), 0.15)} 0%, transparent 70%)`,
          borderRadius: '50%',
          filter: 'blur(40px)',
          opacity: 0.4,
        }}
      />

      <Container maxWidth="lg">
        <Stack spacing={5} alignItems="center" textAlign="center" position="relative">
          {/* Badge */}
          {/* <Chip
            icon={<RocketLaunchIcon />}
            label="Enterprise Ready"
            size="small"
            sx={{
              background: getGradient('accent'),
              color: '#ffffff',
              fontWeight: 600,
              px: 1,
              '& .MuiChip-icon': {
                color: '#ffffff',
              },
            }}
          /> */}

          {/* Main Heading */}
          <Typography
            variant="h1"
            sx={{
              fontSize: { xs: '2.5rem', sm: '3.5rem', md: '4rem' },
              fontWeight: 800,
              lineHeight: 1.1,
              letterSpacing: '-0.02em',
              background: isDark
                ? `linear-gradient(135deg, #ffffff 0%, ${getPrimaryColor(300)} 100%)`
                : `linear-gradient(135deg, ${getPrimaryColor(900)} 0%, ${getPrimaryColor(600)} 100%)`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            Connect Your Data Store.
            <br />
            <Box component="span" sx={{ display: 'block', mt: 1 }}>
              Create APIs <Box component="span" sx={{ color: getPrimaryColor(500) }}>Instantly.</Box>
            </Box>
          </Typography>

          {/* Subtitle */}
          <Typography
            variant="h6"
            sx={{
              maxWidth: 700,
              color: isDark ? '#a0aec0' : '#475569',
              fontWeight: 400,
              lineHeight: 1.6,
              fontSize: { xs: '1rem', md: '1.25rem' },
              opacity: 0.9,
            }}
          >
            DataServe eliminates coding and data access barriers. Connect
            your database, Google Sheets, generate secure APIs
            automatically, and share data seamlessly across teams and
            organizations.
          </Typography>

          {/* CTA Buttons */}
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} mt={2}>
            <Button
              size="large"
              variant="contained"
              endIcon={<ArrowForwardIcon />}
              sx={{
                px: 5,
                py: 1.5,
                borderRadius: '12px',
                background: getGradient('accent'),
                color: '#ffffff',
                fontWeight: 600,
                fontSize: '1rem',
                textTransform: 'none',
                boxShadow: `0 6px 24px ${alpha(getPrimaryColor(500), 0.3)}`,
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover': {
                  transform: 'translateY(-3px)',
                  boxShadow: `0 12px 32px ${alpha(getPrimaryColor(500), 0.4)}`,
                  background: `linear-gradient(135deg, ${getPrimaryColor(400)} 0%, ${getPrimaryColor(600)} 100%)`,
                },
              }}
            >
              Start Building APIs
            </Button>
            <Button
              size="large"
              variant="outlined"
              sx={{
                px: 5,
                py: 1.5,
                borderRadius: '12px',
                border: `2px solid ${getPrimaryColor(500)}`,
                color: getPrimaryColor(500),
                fontWeight: 600,
                fontSize: '1rem',
                textTransform: 'none',
                background: alpha(getPrimaryColor(500), 0.05),
                transition: 'all 0.3s ease',
                '&:hover': {
                  background: alpha(getPrimaryColor(500), 0.1),
                  borderColor: getPrimaryColor(600),
                  transform: 'translateY(-2px)',
                },
              }}
            >
              Schedule a Demo
            </Button>
          </Stack>

          {/* Stats */}
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={{ xs: 2, sm: 4 }}
            mt={4}
            alignItems="center"
          >
            {[
              { value: '10K+', label: 'APIs Generated' },
              { value: '99.9%', label: 'Uptime' },
              { value: '24/7', label: 'Support' },
            ].map((stat) => (
              <Box key={stat.label} sx={{ textAlign: 'center' }}>
                <Typography
                  variant="h3"
                  sx={{
                    fontWeight: 800,
                    color: getPrimaryColor(500),
                    fontSize: { xs: '2rem', md: '2.5rem' },
                  }}
                >
                  {stat.value}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    color: isDark ? '#a0aec0' : '#475569',
                    fontWeight: 500,
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                  }}
                >
                  {stat.label}
                </Typography>
              </Box>
            ))}
          </Stack>

          {/* Feature Flow */}
          <Box sx={{ mt: { xs: 6, md: 8 }, width: '100%' }}>
            <FeatureFlow />
          </Box>
        </Stack>
      </Container>
    </Box>
  );
}