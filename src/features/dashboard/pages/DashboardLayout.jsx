import { Box, IconButton, AppBar, Toolbar, Typography, alpha } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import { useState } from 'react';
import AuthGuard from '../components/AuthGuard';
import Sidebar from '../components/Sidebar';
import { useThemeMode } from '../../../theme/ThemeModeContext';
import { getPrimaryColor } from '../../../theme/tokens';

const drawerWidth = 280;

export default function DashboardLayout({ children, title = 'Dashboard' }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { mode } = useThemeMode();
  const isDark = mode === 'dark';

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  return (
    <AuthGuard>
      <Box sx={{ 
        display: 'flex', 
        minHeight: '100vh',
        width: '100%',
        overflowX: 'hidden',
      }}>
        {/* Top App Bar for Mobile */}
        <AppBar
          position="fixed"
          sx={{
            display: { xs: 'flex', md: 'none' },
            width: '100%',
            background: isDark
              ? 'linear-gradient(180deg, #0a1929 0%, #001433 100%)'
              : 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)',
            backdropFilter: 'blur(10px)',
            backgroundColor: alpha(
              isDark ? '#0a1929' : '#ffffff',
              0.95
            ),
            borderBottom: `1px solid ${alpha(isDark ? '#2d3748' : '#e2e8f0', 0.3)}`,
          }}
        >
          <Toolbar sx={{ width: '100%', px: 2 }}>
            <IconButton
              color="inherit"
              aria-label="open drawer"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{ mr: 2 }}
            >
              <MenuIcon sx={{ color: getPrimaryColor(500) }} />
            </IconButton>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 600,
                color: isDark ? '#ffffff' : getPrimaryColor(900),
                flexGrow: 1,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {title}
            </Typography>
          </Toolbar>
        </AppBar>

        {/* Sidebar */}
        <Sidebar mobileOpen={mobileOpen} handleDrawerToggle={handleDrawerToggle} />

        {/* Main Content */}
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            p: { xs: 2, md: 3 },
            width: { 
              xs: '100%',
              md: `calc(100% - ${drawerWidth}px)`
            },
            maxWidth: '100%',
            mt: { xs: '56px', md: 0 },
            ml: { xs: 0, md: `${drawerWidth}px` },
            overflowX: 'hidden',
          }}
        >
          {children}
        </Box>
      </Box>
    </AuthGuard>
  );
}