import {
  Box,
  Paper,
  Stack,
  Typography,
  alpha,
} from '@mui/material';
import StorageIcon from '@mui/icons-material/Storage';
import ApiIcon from '@mui/icons-material/Api';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import BoltIcon from '@mui/icons-material/Bolt';
import { useThemeMode } from '../../theme/ThemeModeContext';
import { getPrimaryColor, getGradient } from '../../theme/tokens';

function FeatureCard({ icon, title, description, highlight, hasArrowDown }) {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';

  return (
    <>
      <Paper
        elevation={highlight ? 8 : 0}
        sx={{
          px: 4,
          py: 3,
          width: '100%',
          maxWidth: { xs: 320, sm: 280 },
          background: highlight
            ? getGradient('accent')
            : isDark
            ? alpha('#112240', 0.8)
            : '#ffffff',
          color: highlight ? '#ffffff' : isDark ? '#e2e8f0' : '#0f172a',
          borderRadius: '16px',
          border: highlight
            ? 'none'
            : `1px solid ${alpha(isDark ? '#2d3748' : '#e2e8f0', 0.5)}`,
          position: 'relative',
          overflow: 'hidden',
          transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            transform: highlight ? 'translateY(-8px) scale(1.02)' : 'translateY(-8px)',
            boxShadow: highlight
              ? `0 20px 40px ${alpha(getPrimaryColor(500), 0.4)}`
              : `0 12px 32px ${alpha(isDark ? '#000000' : getPrimaryColor(500), 0.15)}`,
          },
          '&::before': highlight && {
            content: '""',
            position: 'absolute',
            top: '-50%',
            left: '-50%',
            width: '200%',
            height: '200%',
            background: 'linear-gradient(45deg, transparent, rgba(255,255,255,0.1), transparent)',
            transform: 'rotate(45deg)',
            animation: 'shimmer 3s infinite',
          },
        }}
      >
        <Stack spacing={2}>
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 52,
              height: 52,
              borderRadius: '12px',
              background: highlight
                ? 'rgba(255,255,255,0.2)'
                : alpha(getPrimaryColor(500), 0.1),
              color: highlight ? '#ffffff' : getPrimaryColor(500),
            }}
          >
            {icon}
          </Box>
          <Typography variant="h6" fontWeight={700}>
            {title}
          </Typography>
          <Typography
            variant="body2"
            sx={{
              opacity: highlight ? 0.95 : 0.8,
              lineHeight: 1.6,
            }}
          >
            {description}
          </Typography>
          {/* {highlight && (
            <Box
              sx={{
                position: 'absolute',
                top: 12,
                right: 12,
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                color: 'rgba(255,255,255,0.8)',
              }}
            >
              <BoltIcon fontSize="small" />
              <Typography variant="caption" fontWeight={600}>
                AUTO
              </Typography>
            </Box>
          )} */}
        </Stack>
      </Paper>
      
      {/* Down arrow for mobile */}
      {hasArrowDown && (
        <Box
          sx={{
            display: { xs: 'flex', sm: 'none' },
            alignItems: 'center',
            justifyContent: 'center',
            width: 40,
            height: 40,
            borderRadius: '50%',
            background: alpha(getPrimaryColor(500), 0.1),
            color: getPrimaryColor(500),
            my: 2,
          }}
        >
          <ArrowDownwardIcon />
        </Box>
      )}
    </>
  );
}

export default function FeatureFlow() {
  const { mode } = useThemeMode();
  const isDark = mode === 'dark'

  return (
    <Box
      sx={{
        position: 'relative',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: '50%',
          left: 0,
          right: 0,
          height: '2px',
          background: isDark
            ? `linear-gradient(90deg, transparent, ${getPrimaryColor(500)}, transparent)`
            : `linear-gradient(90deg, transparent, ${getPrimaryColor(300)}, transparent)`,
          display: { xs: 'none', sm: 'block' },
          opacity: 0.5,
        },
        '&::after': {
          content: '""',
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: '50%',
          width: '2px',
          transform: 'translateX(-50%)',
          background: isDark
            ? `linear-gradient(180deg, transparent, ${getPrimaryColor(500)}, transparent)`
            : `linear-gradient(180deg, transparent, ${getPrimaryColor(300)}, transparent)`,
          display: { xs: 'block', sm: 'none' },
          opacity: 0.3,
        },
      }}
    >
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={{ xs: 0, sm: 4 }}
        alignItems="center"
        justifyContent="center"
        sx={{ position: 'relative', zIndex: 1 }}
      >
        <FeatureCard
          icon={<StorageIcon sx={{ fontSize: 28 }} />}
          title="Your Data Store"
          description="PostgreSQL, MySQL, Oracle, SQL Server, SQLite, Google Sheets"
          hasArrowDown
        />

        {/* Desktop Arrow */}
        <Box
          sx={{
            display: { xs: 'none', sm: 'flex' },
            alignItems: 'center',
            justifyContent: 'center',
            width: 40,
            height: 40,
            borderRadius: '50%',
            background: alpha(getPrimaryColor(500), 0.1),
            color: getPrimaryColor(500),
          }}
        >
          <ArrowForwardIcon />
        </Box>

        <FeatureCard
          highlight
          icon={
            <Box
              sx={{
                width: 32,
                height: 32,
                borderRadius: '8px',
                background: 'rgba(255,255,255,0.9)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: '0.9rem',
                color: getPrimaryColor(600),
              }}
            >
              DS
            </Box>
          }
          title="DataServe"
          description="Auto-scans and generates secure, documented APIs instantly"
          hasArrowDown
        />

        {/* Desktop Arrow */}
        <Box
          sx={{
            display: { xs: 'none', sm: 'flex' },
            alignItems: 'center',
            justifyContent: 'center',
            width: 40,
            height: 40,
            borderRadius: '50%',
            background: alpha(getPrimaryColor(500), 0.1),
            color: getPrimaryColor(500),
          }}
        >
          <ArrowForwardIcon />
        </Box>

        <FeatureCard
          icon={<ApiIcon sx={{ fontSize: 28 }} />}
          title="REST APIs"
          description="Secure, documented, and ready to use with auto-generated Swagger UI"
        />
      </Stack>
    </Box>
  );
}