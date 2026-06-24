import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Typography,
  alpha,
  IconButton,
  Divider,
  Avatar,
  Chip,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import ApiIcon from '@mui/icons-material/Api';
import StorageIcon from '@mui/icons-material/Storage';
import SettingsIcon from '@mui/icons-material/Settings';
import PeopleIcon from '@mui/icons-material/People';
import LogoutIcon from '@mui/icons-material/Logout';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import AddIcon from '@mui/icons-material/Add';
import NotificationsIcon from '@mui/icons-material/Notifications';
import MenuIcon from '@mui/icons-material/Menu';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom'; // Add useLocation
import { useThemeMode } from '../../../theme/ThemeModeContext';
import { getPrimaryColor, getGradient } from '../../../theme/tokens';

const drawerWidth = 280;

const menuItems = [
  { text: 'Home', icon: <DashboardIcon />, path: '/dashboard' },
  { text: 'APIs', icon: <ApiIcon />, path: '/dashboard/apis' },
  { text: 'Data Sources', icon: <StorageIcon />, path: '/dashboard/data-sources' },
  { text: 'Team', icon: <PeopleIcon />, path: '/dashboard/team' },
  { text: 'Settings', icon: <SettingsIcon />, path: '/dashboard/settings' },
];

export default function Sidebar({ mobileOpen, handleDrawerToggle }) {
  const { mode, toggleTheme } = useThemeMode();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const location = useLocation(); // Get current location
  const isDark = mode === 'dark';

  // Mock user data - replace with actual user data
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const organization = localStorage.getItem('current_org') || null;

  // Get active item based on current path
  const getActiveItem = () => {
    const currentPath = location.pathname;
    
    // Find exact match first
    const exactMatch = menuItems.find(item => item.path === currentPath);
    if (exactMatch) return exactMatch.text;
    
    // Find partial match for nested routes (e.g., /dashboard/apis/edit/1)
    const partialMatch = menuItems.find(item => currentPath.startsWith(item.path));
    if (partialMatch) return partialMatch.text;
    
    // Default to Dashboard
    return 'Dashboard';
  };

  const activeItem = getActiveItem();

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    localStorage.removeItem('current_org');
    navigate('/');
  };

  const handleNavigation = (item) => {
    navigate(item.path);
    if (isMobile) {
      handleDrawerToggle();
    }
  };

  const handleCreateOrg = () => {
    navigate('/dashboard/create-organization');
    if (isMobile) {
      handleDrawerToggle();
    }
  };

  const drawerContent = (
    <>
      {/* Logo Section */}
      <Box sx={{ p: 3, borderBottom: `1px solid ${alpha(isDark ? '#2d3748' : '#e2e8f0', 0.3)}` }}>
        <Stack direction="row" spacing={1.5} alignItems="center" justifyContent="space-between">
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: '12px',
                background: getGradient('accent'),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: '1rem',
                color: '#ffffff',
              }}
            >
              DS
            </Box>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                background: getGradient('accent'),
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              DataServe
            </Typography>
          </Stack>
          {isMobile && (
            <IconButton onClick={handleDrawerToggle} size="small">
              <ChevronLeftIcon />
            </IconButton>
          )}
        </Stack>
      </Box>

      {/* Organization Selector */}
      {/* <Box sx={{ p: 3 }}>
        {organization ? (
          <Box
            sx={{
              p: 2,
              borderRadius: '12px',
              background: alpha(getPrimaryColor(500), 0.1),
              border: `1px solid ${alpha(getPrimaryColor(500), 0.2)}`,
            }}
          >
            <Typography
              variant="subtitle2"
              sx={{
                fontWeight: 600,
                color: getPrimaryColor(500),
                mb: 1,
              }}
            >
              Organization
            </Typography>
            <Typography
              variant="body1"
              sx={{
                fontWeight: 600,
                color: isDark ? '#ffffff' : '#0f172a',
              }}
            >
              {organization}
            </Typography>
            <Chip
              label="Active"
              size="small"
              sx={{
                mt: 1,
                background: alpha('#10b981', 0.2),
                color: '#10b981',
                fontWeight: 600,
                fontSize: '0.75rem',
              }}
            />
          </Box>
        ) : (
          <Box
            sx={{
              p: 2,
              borderRadius: '12px',
              background: alpha('#f59e0b', 0.1),
              border: `1px solid ${alpha('#f59e0b', 0.2)}`,
              textAlign: 'center',
            }}
          >
            <Typography
              variant="subtitle2"
              sx={{
                fontWeight: 600,
                color: '#f59e0b',
                mb: 1,
              }}
            >
              No Organization
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: isDark ? '#a0aec0' : '#64748b',
                mb: 2,
              }}
            >
              Create an organization to get started
            </Typography>
            <IconButton
              onClick={handleCreateOrg}
              sx={{
                background: getGradient('accent'),
                color: '#ffffff',
                '&:hover': {
                  background: 'linear-gradient(135deg, #4db5ff 0%, #0077e6 100%)',
                },
              }}
            >
              <AddIcon />
            </IconButton>
          </Box>
        )}
      </Box> */}

      {/* Navigation Menu */}
      <Box sx={{ flex: 1, px: 2 }}>
        <List>
          {menuItems.map((item) => (
            <ListItem key={item.text} disablePadding sx={{ mb: 1 }}>
              <ListItemButton
                selected={activeItem === item.text}
                onClick={() => handleNavigation(item)}
                sx={{
                  borderRadius: '10px',
                  '&.Mui-selected': {
                    background: alpha(getPrimaryColor(500), 0.15),
                    '&:hover': {
                      background: alpha(getPrimaryColor(500), 0.2),
                    },
                  },
                  '&:hover': {
                    background: isDark
                      ? alpha('#ffffff', 0.05)
                      : alpha(getPrimaryColor(500), 0.05),
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    color: activeItem === item.text ? getPrimaryColor(500) : isDark ? '#a0aec0' : '#64748b',
                    minWidth: 40,
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.text}
                  sx={{
                    '& .MuiListItemText-primary': {
                      fontWeight: activeItem === item.text ? 600 : 500,
                      color: activeItem === item.text
                        ? getPrimaryColor(500)
                        : isDark ? '#e2e8f0' : '#0f172a',
                    },
                  }}
                />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Box>

      <Divider sx={{ my: 2 }} />

      {/* User Profile & Actions */}
      <Box sx={{ p: 2 }}>
        <Stack spacing={2}>
          {/* Theme Toggle */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              p: 1.5,
              borderRadius: '10px',
              background: isDark ? alpha('#ffffff', 0.05) : alpha(getPrimaryColor(500), 0.05),
            }}
          >
            <Typography
              variant="body2"
              sx={{
                fontWeight: 500,
                color: isDark ? '#a0aec0' : '#64748b',
              }}
            >
              Theme
            </Typography>
            <IconButton
              onClick={toggleTheme}
              size="small"
              sx={{
                background: alpha(getPrimaryColor(500), 0.1),
                color: getPrimaryColor(500),
                '&:hover': {
                  background: alpha(getPrimaryColor(500), 0.2),
                },
              }}
            >
              {mode === 'dark' ? <LightModeIcon /> : <DarkModeIcon />}
            </IconButton>
          </Box>

          {/* Notifications */}
          {/* <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              p: 1.5,
              borderRadius: '10px',
              background: isDark ? alpha('#ffffff', 0.05) : alpha(getPrimaryColor(500), 0.05),
            }}
          >
            <Typography
              variant="body2"
              sx={{
                fontWeight: 500,
                color: isDark ? '#a0aec0' : '#64748b',
              }}
            >
              Notifications
            </Typography>
            <IconButton
              size="small"
              sx={{
                background: alpha(getPrimaryColor(500), 0.1),
                color: getPrimaryColor(500),
                position: 'relative',
                '&:hover': {
                  background: alpha(getPrimaryColor(500), 0.2),
                },
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  top: 4,
                  right: 4,
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: '#ef4444',
                },
              }}
            >
              <NotificationsIcon fontSize="small" />
            </IconButton>
          </Box> */}

          {/* User Profile */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              p: 1.5,
              borderRadius: '10px',
              background: isDark ? alpha('#ffffff', 0.05) : alpha(getPrimaryColor(500), 0.05),
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Avatar
                sx={{
                  width: 36,
                  height: 36,
                  background: getGradient('accent'),
                  fontWeight: 600,
                }}
              >
                {user.name?.charAt(0) || 'U'}
              </Avatar>
              <Box>
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: 600,
                    color: isDark ? '#ffffff' : '#0f172a',
                  }}
                >
                  {user.name || 'User'}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    color: isDark ? '#a0aec0' : '#64748b',
                  }}
                >
                  {user.email || 'user@example.com'}
                </Typography>
              </Box>
            </Box>
            <IconButton
              onClick={handleLogout}
              size="small"
              sx={{
                color: '#ef4444',
                '&:hover': {
                  background: alpha('#ef4444', 0.1),
                },
              }}
            >
              <LogoutIcon />
            </IconButton>
          </Box>
        </Stack>
      </Box>
    </>
  );

  return (
    <>
      {/* Mobile Drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{
          keepMounted: true,
        }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
            background: isDark
              ? 'linear-gradient(180deg, #0a1929 0%, #001433 100%)'
              : 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)',
            borderRight: `1px solid ${alpha(isDark ? '#2d3748' : '#e2e8f0', 0.5)}`,
          },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Desktop Permanent Drawer */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
            background: isDark
              ? 'linear-gradient(180deg, #0a1929 0%, #001433 100%)'
              : 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)',
            borderRight: `1px solid ${alpha(isDark ? '#2d3748' : '#e2e8f0', 0.5)}`,
          },
        }}
        open
      >
        {drawerContent}
      </Drawer>
    </>
  );
}