import {
  AppBar,
  Box,
  Button,
  IconButton,
  Stack,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
  Drawer,
  List,
  ListItem,
  ListItemText,
  Container,
  alpha,
} from '@mui/material';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { useState } from 'react';
import { useThemeMode } from '../../theme/ThemeModeContext';
import { getThemeColors, getGradient, getPrimaryColor } from '../../theme/tokens';
import { useNavigate } from 'react-router-dom';

export default function Navbar() {
  const { mode, toggleTheme } = useThemeMode();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();

  const colors = getThemeColors(mode);
  const isDark = mode === 'dark';

  const navItems = ['Features', 'Pricing', 'FAQ', 'Support'];

  const toggleDrawer = () => {
    setDrawerOpen(!drawerOpen);
  };

  return (
    <>
      <AppBar 
        elevation={0} 
        position="fixed"
        sx={{
          background: isDark 
            ? 'linear-gradient(135deg, #0a1929 0%, #112240 100%)'
            : 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
          backdropFilter: 'blur(10px)',
          backgroundColor: alpha(
            isDark ? '#0a1929' : '#ffffff',
            0.95
          ),
          borderBottom: `1px solid ${alpha(
            isDark ? '#2d3748' : '#e2e8f0',
            0.3
          )}`,
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        <Container maxWidth="xl">
          <Toolbar 
            sx={{ 
              justifyContent: 'space-between', 
              py: 2,
              minHeight: { xs: 64, md: 72 }
            }}
          >
            {/* Left Section - Logo */}
            <Stack 
              direction="row" 
              spacing={2} 
              alignItems="center"
            >
              {isMobile && (
                <IconButton 
                  onClick={toggleDrawer} 
                  sx={{
                    background: alpha(getPrimaryColor(500), 0.1),
                    color: getPrimaryColor(500),
                    mr: 1,
                    '&:hover': {
                      background: alpha(getPrimaryColor(500), 0.2),
                    },
                  }}
                >
                  {drawerOpen ? <CloseIcon /> : <MenuIcon />}
                </IconButton>
              )}
              
              <Stack 
                direction="row" 
                
                spacing={1.5} 
                alignItems="center"
                sx={{ 
                  cursor: 'pointer',
                }}
              >
                <Box
                  sx={{
                    width: { xs: 36, md: 42 },
                    height: { xs: 36, md: 42 },
                    borderRadius: '12px',
                    background: getGradient('accent'),
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: { xs: '1rem', md: '1.1rem' },
                    color: '#ffffff',
                    boxShadow: `0 4px 20px ${alpha(getPrimaryColor(500), 0.3)}`,
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'scale(1.05)',
                      boxShadow: `0 6px 24px ${alpha(getPrimaryColor(500), 0.4)}`,
                    },
                  }}
                >
                  DS
                </Box>
                <Typography 
                  variant="h6" 
                  
                  sx={{ 
                    fontWeight: 700,
                    color: isDark ? colors.text.primary : getPrimaryColor(700),
                    fontSize: { xs: '1.1rem', md: '1.25rem' },
                    letterSpacing: '-0.5px',
                  }}
                >
                  DataServe
                </Typography>
              </Stack>
            </Stack>

            {/* Navigation Items - Desktop */}
            {!isMobile && (
              <Stack 
                direction="row" 
                spacing={3} 
                alignItems="center"
              >
                {navItems.map((item) => (
                  <Typography 
                    key={item}
                    variant="body1" 
                    sx={{ 
                      fontWeight: 500,
                      color: colors.text.secondary,
                      position: 'relative',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        color: getPrimaryColor(500),
                        transform: 'translateY(-1px)',
                      },
                      '&::after': {
                        content: '""',
                        position: 'absolute',
                        bottom: -6,
                        left: 0,
                        width: 0,
                        height: '2px',
                        background: getPrimaryColor(500),
                        transition: 'width 0.3s ease',
                      },
                      '&:hover::after': {
                        width: '100%',
                      },
                    }}
                  >
                    {item}
                  </Typography>
                ))}
              </Stack>
            )}

            {/* Right Section - Actions */}
            <Stack 
              direction="row" 
              spacing={2} 
              alignItems="center"
            >
              <IconButton
                onClick={toggleTheme}
                sx={{
                  background: alpha(getPrimaryColor(500), 0.1),
                  color: getPrimaryColor(500),
                  '&:hover': {
                    background: alpha(getPrimaryColor(500), 0.2),
                    transform: 'rotate(15deg)',
                  },
                  transition: 'all 0.3s ease',
                }}
              >
                {isDark ? (
                  <LightModeIcon sx={{ fontSize: '1.25rem' }} />
                ) : (
                  <DarkModeIcon sx={{ fontSize: '1.25rem' }} />
                )}
              </IconButton>

              {!isMobile && (
                <>
                  <Button
                    variant="outlined"
                    sx={{
                      px: 3,
                      py: 0.8,
                      borderRadius: '10px',
                      border: `2px solid ${getPrimaryColor(500)}`,
                      color: getPrimaryColor(500),
                      fontWeight: 600,
                      
                      fontSize: '0.9rem',
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        background: alpha(getPrimaryColor(500), 0.1),
                        borderColor: getPrimaryColor(600),
                        transform: 'translateY(-1px)',
                      },
                    }}
                  >
                    Sign In
                  </Button>
                  <Button
                    variant="contained"
                    endIcon={<ArrowForwardIcon />}
                    onClick={() => navigate('/login')}
                    sx={{
                      px: 3.5,
                      py: 0.8,
                      borderRadius: '10px',
                      background: getGradient('accent'),
                      color: '#ffffff',
                      fontWeight: 600,
                      fontSize: '0.9rem',
                      textTransform: 'none',
                      boxShadow: `0 4px 14px ${alpha(getPrimaryColor(500), 0.3)}`,
                      transition: 'all 0.3s ease',
                      '&:hover': {
                        background: 'linear-gradient(135deg, #4db5ff 0%, #0077e6 100%)',
                        transform: 'translateY(-2px)',
                        boxShadow: `0 6px 20px ${alpha(getPrimaryColor(500), 0.4)}`,
                      },
                    }}
                  >
                    Get Started
                  </Button>
                </>
              )}
            </Stack>
          </Toolbar>
        </Container>
      </AppBar>

      {/* Mobile Drawer */}
      <Drawer
        anchor="left"
        open={drawerOpen}
        onClose={toggleDrawer}
        sx={{
          '& .MuiDrawer-paper': {
            width: '80%',
            maxWidth: 280,
            background: isDark 
              ? 'linear-gradient(135deg, #0a1929 0%, #112240 100%)'
              : 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
            borderRight: `1px solid ${alpha(
              isDark ? '#2d3748' : '#e2e8f0',
              0.3
            )}`,
          },
        }}
      >
        <Box sx={{ p: 3, height: '100%' }}>
          {/* Drawer Header */}
          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={4}>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: '10px',
                  background: getGradient('accent'),
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  color: '#ffffff',
                  boxShadow: `0 4px 14px ${alpha(getPrimaryColor(500), 0.3)}`,
                }}
              >
                DS
              </Box>
              <Typography 
                variant="h6" 
                sx={{ 
                  fontWeight: 700,
                  color: isDark ? colors.text.primary : getPrimaryColor(700),
                }}
              >
                DataServe
              </Typography>
            </Stack>
            <IconButton 
              onClick={toggleDrawer}
              sx={{
                color: colors.text.secondary,
                '&:hover': {
                  color: getPrimaryColor(500),
                },
              }}
            >
              <CloseIcon />
            </IconButton>
          </Stack>

          {/* Drawer Content */}
          <List sx={{ mb: 3 }}>
            {navItems.map((item) => (
              <ListItem 
                key={item} 
                button 
                onClick={toggleDrawer}
                sx={{ 
                  py: 1.5,
                  mb: 1,
                  borderRadius: '8px',
                  '&:hover': {
                    background: alpha(getPrimaryColor(500), 0.1),
                  },
                  transition: 'all 0.2s ease',
                }}
              >
                <ListItemText 
                  primary={
                    <Typography 
                      sx={{ 
                        fontWeight: 500,
                        color: colors.text.primary,
                      }}
                    >
                      {item}
                    </Typography>
                  } 
                />
              </ListItem>
            ))}
          </List>

          {/* Drawer Actions */}
          <Stack spacing={2}>
            <Button
              variant="outlined"
              fullWidth
              onClick={toggleDrawer}
              sx={{
                py: 1.2,
                borderRadius: '8px',
                border: `2px solid ${getPrimaryColor(500)}`,
                color: getPrimaryColor(500),
                fontWeight: 600,
                '&:hover': {
                  background: alpha(getPrimaryColor(500), 0.1),
                  borderColor: getPrimaryColor(600),
                },
              }}
            >
              Sign In
            </Button>
            <Button
              variant="contained"
              fullWidth
              onClick={toggleDrawer}
              sx={{
                py: 1.2,
                borderRadius: '8px',
                background: getGradient('accent'),
                color: '#ffffff',
                fontWeight: 600,
                textTransform: 'none',
                boxShadow: `0 4px 14px ${alpha(getPrimaryColor(500), 0.3)}`,
                '&:hover': {
                  background: 'linear-gradient(135deg, #4db5ff 0%, #0077e6 100%)',
                },
              }}
            >
              Get Started
            </Button>
            <Box sx={{ pt: 2, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <IconButton 
                onClick={toggleTheme}
                sx={{
                  background: alpha(getPrimaryColor(500), 0.1),
                  color: getPrimaryColor(500),
                  mr: 1,
                  '&:hover': {
                    background: alpha(getPrimaryColor(500), 0.2),
                  },
                }}
              >
                {isDark ? <LightModeIcon /> : <DarkModeIcon />}
              </IconButton>
              <Typography variant="body2" sx={{ color: colors.text.secondary }}>
                {isDark ? 'Light Mode' : 'Dark Mode'}
              </Typography>
            </Box>
          </Stack>
        </Box>
      </Drawer>

      {/* Spacer */}
      <Box sx={{ height: { xs: 64, md: 72 } }} />
    </>
  );
}