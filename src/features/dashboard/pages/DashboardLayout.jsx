import {
  Box,
  IconButton,
  AppBar,
  Toolbar,
  Typography,
  alpha,
  Avatar,
  Badge,
  Menu,
  MenuItem,
  Divider,
  ListItemIcon,
  Stack,
  Chip,
  Button,
  Breadcrumbs,
  Link,
  Tooltip,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import NotificationsIcon from '@mui/icons-material/Notifications';
import SettingsIcon from '@mui/icons-material/Settings';
import PersonIcon from '@mui/icons-material/Person';
import LogoutIcon from '@mui/icons-material/Logout';
import HelpIcon from '@mui/icons-material/Help';
import BusinessIcon from '@mui/icons-material/Business';
import SearchIcon from '@mui/icons-material/Search';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import { useState } from 'react';
import AuthGuard from '../components/AuthGuard';
import Sidebar from '../components/Sidebar';
import { useThemeMode } from '../../../theme/ThemeModeContext';
import { getPrimaryColor, getGradient } from '../../../theme/tokens';
import { useNavigate } from 'react-router-dom';

const drawerWidth = 280;

export default function DashboardLayout({ children, title = 'Home' }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [notificationsAnchorEl, setNotificationsAnchorEl] = useState(null);
  const { mode, toggleTheme } = useThemeMode();
  const isDark = mode === 'dark';
  const navigate = useNavigate();

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleNotificationsOpen = (event) => {
    setNotificationsAnchorEl(event.currentTarget);
  };

  const handleNotificationsClose = () => {
    setNotificationsAnchorEl(null);
  };

  const handleLogout = () => {
    // Handle logout logic here
    navigate('/login');
    handleMenuClose();
  };

  const organizationName = "Blisso Inc.";
  const user = {
    name: "John Doe",
    email: "john@techcorp.com",
    role: "Admin",
    avatar: "JD",
  };

  const notifications = [
    { id: 1, text: 'New API request received', time: '5 min ago', read: false },
    { id: 2, text: 'Database backup completed', time: '1 hour ago', read: false },
    { id: 3, text: 'System update available', time: '2 hours ago', read: true },
    { id: 4, text: 'API endpoint is down', time: '4 hours ago', read: true },
  ];

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <AuthGuard>
      <Box sx={{ 
        display: 'flex', 
        minHeight: '100vh',
        width: '100%',
        overflowX: 'hidden',
      }}>
        {/* Top App Bar */}
        <AppBar
          position="fixed"
          sx={{
            width: { md: `calc(100% - ${drawerWidth}px)` },
            ml: { md: `${drawerWidth}px` },
            background: isDark
              ? 'linear-gradient(90deg, #0a1929 0%, #001433 100%)'
              : 'linear-gradient(90deg, #ffffff 0%, #f8fafc 100%)',
            backdropFilter: 'blur(10px)',
            backgroundColor: alpha(
              isDark ? '#0a1929' : '#ffffff',
              0.98
            ),
            borderBottom: `1px solid ${alpha(isDark ? '#2d3748' : '#e2e8f0', 0.3)}`,
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
            zIndex: (theme) => theme.zIndex.drawer + 1,
          }}
        >
          <Toolbar sx={{ 
            width: '100%', 
            px: { xs: 2, md: 3 },
            minHeight: '72px',
          }}>
            {/* Left side: Menu button and Organization */}
            <Stack direction="row" alignItems="center" spacing={2} sx={{ flexGrow: 1 }}>
              {/* Menu button for mobile */}
              <IconButton
                color="inherit"
                aria-label="open drawer"
                edge="start"
                onClick={handleDrawerToggle}
                sx={{ 
                  mr: 2,
                  display: { xs: 'flex', md: 'none' },
                }}
              >
                <MenuIcon sx={{ color: getPrimaryColor(500) }} />
              </IconButton>

              {/* Organization Branding */}
              <Stack direction="row" alignItems="center" spacing={1.5}>
                <Box
                  sx={{
                    p: 1,
                    borderRadius: '12px',
                    background: getGradient('accent'),
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <BusinessIcon sx={{ color: '#ffffff', fontSize: 20 }} />
                </Box>
                <Box>
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 700,
                      color: isDark ? '#ffffff' : getPrimaryColor(900),
                      fontSize: { xs: '1rem', sm: '1.25rem' },
                    }}
                  >
                    {organizationName}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{
                      color: isDark ? '#a0aec0' : '#64748b',
                      fontWeight: 500,
                      display: { xs: 'none', sm: 'block' },
                    }}
                  >
                    API Management Platform
                  </Typography>
                </Box>
              </Stack>

              {/* Breadcrumbs for desktop */}
              {/* <Breadcrumbs 
                aria-label="breadcrumb" 
                sx={{ 
                  ml: 3,
                  display: { xs: 'none', md: 'flex' },
                }}
              >
                <Link
                  underline="hover"
                  color={isDark ? '#a0aec0' : '#64748b'}
                  href="/dashboard"
                  sx={{ fontWeight: 500 }}
                >
                  Dashboard
                </Link>
                <Typography 
                  color={isDark ? '#ffffff' : getPrimaryColor(900)}
                  sx={{ fontWeight: 600 }}
                >
                  {title}
                </Typography>
              </Breadcrumbs> */}
            </Stack>

            {/* Right side: Actions and User Profile */}
            <Stack direction="row" alignItems="center" spacing={1.5}>
              {/* Search button */}
              {/* <Tooltip title="Search">
                <IconButton
                  sx={{
                    color: isDark ? '#a0aec0' : '#64748b',
                    '&:hover': {
                      color: getPrimaryColor(500),
                      background: alpha(getPrimaryColor(500), 0.1),
                    },
                  }}
                >
                  <SearchIcon />
                </IconButton>
              </Tooltip> */}

              {/* Theme toggle */}
              <Tooltip title={`Switch to ${mode === 'dark' ? 'light' : 'dark'} mode`}>
                <IconButton
                  onClick={toggleTheme}
                  sx={{
                    color: isDark ? '#a0aec0' : '#64748b',
                    '&:hover': {
                      color: getPrimaryColor(500),
                      background: alpha(getPrimaryColor(500), 0.1),
                    },
                  }}
                >
                  {mode === 'dark' ? <LightModeIcon /> : <DarkModeIcon />}
                </IconButton>
              </Tooltip>

              {/* Notifications */}
              {/* <Tooltip title="Notifications">
                <IconButton
                  onClick={handleNotificationsOpen}
                  sx={{
                    color: isDark ? '#a0aec0' : '#64748b',
                    '&:hover': {
                      color: getPrimaryColor(500),
                      background: alpha(getPrimaryColor(500), 0.1),
                    },
                  }}
                >
                  <Badge badgeContent={unreadCount} color="error">
                    <NotificationsIcon />
                  </Badge>
                </IconButton>
              </Tooltip> */}

              {/* User Role Chip */}
              <Chip
                label={user.role}
                size="small"
                sx={{
                  display: { xs: 'none', sm: 'flex' },
                  background: alpha(getPrimaryColor(500), 0.1),
                  color: getPrimaryColor(600),
                  fontWeight: 600,
                  border: 'none',
                }}
              />

              {/* User Profile */}
              <Tooltip title="Account settings">
                <IconButton
                  onClick={handleMenuOpen}
                  sx={{
                    p: 0.5,
                    border: `2px solid ${alpha(getPrimaryColor(500), 0.3)}`,
                    '&:hover': {
                      border: `2px solid ${getPrimaryColor(500)}`,
                    },
                  }}
                >
                  <Avatar
                    sx={{
                      width: 36,
                      height: 36,
                      bgcolor: getPrimaryColor(500),
                      fontWeight: 600,
                    }}
                  >
                    {user.avatar}
                  </Avatar>
                </IconButton>
              </Tooltip>
            </Stack>
          </Toolbar>
        </AppBar>

        {/* Notifications Menu */}
        {/* <Menu
          anchorEl={notificationsAnchorEl}
          open={Boolean(notificationsAnchorEl)}
          onClose={handleNotificationsClose}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          PaperProps={{
            sx: {
              mt: 1.5,
              minWidth: 320,
              maxWidth: 400,
              maxHeight: 400,
              background: isDark
                ? 'linear-gradient(180deg, #112240 0%, #0a1929 100%)'
                : '#ffffff',
              border: `1px solid ${alpha(isDark ? '#2d3748' : '#e2e8f0', 0.5)}`,
              borderRadius: '16px',
              overflow: 'hidden',
            },
          }}
        >
          <Box sx={{ p: 2, borderBottom: `1px solid ${alpha(isDark ? '#2d3748' : '#e2e8f0', 0.5)}` }}>
            <Typography variant="h6" sx={{ fontWeight: 600, color: isDark ? '#ffffff' : getPrimaryColor(900) }}>
              Notifications
            </Typography>
            <Typography variant="caption" sx={{ color: isDark ? '#a0aec0' : '#64748b' }}>
              You have {unreadCount} unread notifications
            </Typography>
          </Box>
          <Box sx={{ maxHeight: 300, overflow: 'auto' }}>
            {notifications.map((notification) => (
              <MenuItem
                key={notification.id}
                sx={{
                  p: 2,
                  borderBottom: `1px solid ${alpha(isDark ? '#2d3748' : '#e2e8f0', 0.1)}`,
                  '&:hover': {
                    background: alpha(getPrimaryColor(500), 0.05),
                  },
                }}
              >
                <Box sx={{ width: '100%' }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                    <Typography variant="body2" sx={{ color: isDark ? '#ffffff' : getPrimaryColor(900), fontWeight: notification.read ? 400 : 600 }}>
                      {notification.text}
                    </Typography>
                    {!notification.read && (
                      <Box sx={{ width: 8, height: 8, borderRadius: '50%', background: getPrimaryColor(500) }} />
                    )}
                  </Stack>
                  <Typography variant="caption" sx={{ color: isDark ? '#a0aec0' : '#64748b', display: 'block', mt: 0.5 }}>
                    {notification.time}
                  </Typography>
                </Box>
              </MenuItem>
            ))}
          </Box>
          <MenuItem
            sx={{
              p: 2,
              justifyContent: 'center',
              borderTop: `1px solid ${alpha(isDark ? '#2d3748' : '#e2e8f0', 0.5)}`,
            }}
          >
            <Button fullWidth variant="text" sx={{ color: getPrimaryColor(500), fontWeight: 600 }}>
              View All Notifications
            </Button>
          </MenuItem>
        </Menu> */}

        {/* User Profile Menu */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          PaperProps={{
            sx: {
              mt: 1.5,
              minWidth: 240,
              background: isDark
                ? 'linear-gradient(180deg, #112240 0%, #0a1929 100%)'
                : '#ffffff',
              border: `1px solid ${alpha(isDark ? '#2d3748' : '#e2e8f0', 0.5)}`,
              borderRadius: '16px',
              overflow: 'hidden',
            },
          }}
        >
          {/* User Info */}
          <Box sx={{ p: 2, textAlign: 'center' }}>
            <Avatar
              sx={{
                width: 64,
                height: 64,
                bgcolor: getPrimaryColor(500),
                fontWeight: 700,
                fontSize: '1.5rem',
                mx: 'auto',
                mb: 2,
              }}
            >
              {user.avatar}
            </Avatar>
            <Typography variant="h6" sx={{ fontWeight: 600, color: isDark ? '#ffffff' : getPrimaryColor(900) }}>
              {user.name}
            </Typography>
            <Typography variant="body2" sx={{ color: isDark ? '#a0aec0' : '#64748b', mb: 1 }}>
              {user.email}
            </Typography>
            <Chip
              label={user.role}
              size="small"
              sx={{
                background: alpha(getPrimaryColor(500), 0.1),
                color: getPrimaryColor(600),
                fontWeight: 600,
              }}
            />
          </Box>

          <Divider sx={{ borderColor: alpha(isDark ? '#2d3748' : '#e2e8f0', 0.5) }} />

          {/* Menu Items */}
          <MenuItem onClick={handleMenuClose} sx={{ py: 1.5, px: 2 }}>
            <ListItemIcon>
              <PersonIcon fontSize="small" sx={{ color: getPrimaryColor(500) }} />
            </ListItemIcon>
            <Typography variant="body2">My Profile</Typography>
          </MenuItem>

          <MenuItem onClick={handleMenuClose} sx={{ py: 1.5, px: 2 }}>
            <ListItemIcon>
              <SettingsIcon fontSize="small" sx={{ color: getPrimaryColor(500) }} />
            </ListItemIcon>
            <Typography variant="body2">Settings</Typography>
          </MenuItem>

          {/* <MenuItem onClick={handleMenuClose} sx={{ py: 1.5, px: 2 }}>
            <ListItemIcon>
              <HelpIcon fontSize="small" sx={{ color: getPrimaryColor(500) }} />
            </ListItemIcon>
            <Typography variant="body2">Help & Support</Typography>
          </MenuItem> */}

          <Divider sx={{ borderColor: alpha(isDark ? '#2d3748' : '#e2e8f0', 0.5) }} />

          <MenuItem onClick={handleLogout} sx={{ py: 1.5, px: 2, color: '#ef4444' }}>
            <ListItemIcon>
              <LogoutIcon fontSize="small" sx={{ color: '#ef4444' }} />
            </ListItemIcon>
            <Typography variant="body2">Logout</Typography>
          </MenuItem>
        </Menu>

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
            mt: { xs: '72px', md: '72px' },
            ml: { xs: 0, md: `${drawerWidth}px` },
            overflowX: 'hidden',
          }}
        >
          {/* Page Title for mobile */}
          {/* <Typography
            variant="h4"
            sx={{
              fontWeight: 700,
              color: isDark ? '#ffffff' : getPrimaryColor(900),
              mb: 3,
              display: { xs: 'block', md: 'none' },
            }}
          >
            {title}
          </Typography> */}
          {children}
        </Box>
      </Box>
    </AuthGuard>
  );
}