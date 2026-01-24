import {
  Box,
  Button,
  TextField,
  Typography,
  Stack,
  IconButton,
  InputAdornment,
  Divider,
  alpha,
  Container,
  Paper,
} from '@mui/material';
import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import EmailIcon from '@mui/icons-material/Email';
import LockIcon from '@mui/icons-material/Lock';
import PersonIcon from '@mui/icons-material/Person';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import GoogleIcon from '@mui/icons-material/Google';
import GitHubIcon from '@mui/icons-material/GitHub';
import { useThemeMode } from '../../../theme/ThemeModeContext';
import { getPrimaryColor, getGradient } from '../../../theme/tokens';

// Mock API calls - replace with your actual API
const loginUser = async (credentials) => {
  // Simulate API call
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ token: 'mock-jwt-token', user: { email: credentials.email } });
    }, 1000);
  });
};

const registerUser = async (userData) => {
  // Simulate API call
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ token: 'mock-jwt-token', user: userData });
    }, 1000);
  });
};

export default function AuthForm({ mode = 'login' }) {
  const { mode: themeMode } = useThemeMode();
  const isDark = themeMode === 'dark';
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    name: '',
  });

  // React Query mutations
  const loginMutation = useMutation({
    mutationFn: loginUser,
    onSuccess: (data) => {
      console.log('Login successful:', data);
      // Handle successful login (store token, redirect, etc.)
    },
    onError: (error) => {
      console.error('Login failed:', error);
    },
  });

  const registerMutation = useMutation({
    mutationFn: registerUser,
    onSuccess: (data) => {
      console.log('Registration successful:', data);
      // Handle successful registration
    },
    onError: (error) => {
      console.error('Registration failed:', error);
    },
  });

  const isLogin = mode === 'login';
  const isLoading = loginMutation.isPending || registerMutation.isPending;

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (isLogin) {
      loginMutation.mutate({
        email: formData.email,
        password: formData.password,
      });
    } else {
      if (formData.password !== formData.confirmPassword) {
        alert('Passwords do not match!');
        return;
      }
      registerMutation.mutate({
        name: formData.name,
        email: formData.email,
        password: formData.password,
      });
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSocialLogin = (provider) => {
    console.log(`Logging in with ${provider}`);
    // Implement social login
  };

  return (
    <Container maxWidth="sm">
      <Paper
        elevation={0}
        sx={{
          p: { xs: 4, md: 5 },
          borderRadius: '24px',
          background: isDark
            ? 'linear-gradient(180deg, #0a1929 0%, #112240 100%)'
            : 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)',
          border: `1px solid ${alpha(isDark ? '#2d3748' : '#e2e8f0', 0.5)}`,
          boxShadow: `0 20px 60px ${alpha(isDark ? '#000000' : getPrimaryColor(500), 0.15)}`,
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '4px',
            background: getGradient('accent'),
          },
        }}
      >
        {/* Logo and Title */}
        <Stack spacing={3} alignItems="center" mb={4}>
          <Box
            sx={{
              width: 64,
              height: 64,
              borderRadius: '16px',
              background: getGradient('accent'),
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: '1.5rem',
              color: '#ffffff',
              boxShadow: `0 8px 24px ${alpha(getPrimaryColor(500), 0.4)}`,
            }}
          >
            DS
          </Box>
          
          <Stack spacing={1} alignItems="center">
            <Typography
              variant="h4"
              sx={{
                fontWeight: 700,
                color: isDark ? '#ffffff' : getPrimaryColor(900),
                textAlign: 'center',
              }}
            >
              {isLogin ? 'Welcome Back' : 'Create Account'}
            </Typography>
            <Typography
              variant="body1"
              sx={{
                color: isDark ? '#a0aec0' : '#64748b',
                textAlign: 'center',
              }}
            >
              {isLogin
                ? 'Sign in to access your DataServe dashboard'
                : 'Join DataServe and start building APIs instantly'}
            </Typography>
          </Stack>
        </Stack>

        {/* Social Login Buttons */}
        <Stack spacing={2} mb={4}>
          <Button
            fullWidth
            variant="outlined"
            startIcon={<GoogleIcon />}
            onClick={() => handleSocialLogin('google')}
            sx={{
              py: 1.5,
              borderRadius: '12px',
              border: `2px solid ${isDark ? '#2d3748' : '#e2e8f0'}`,
              color: isDark ? '#ffffff' : '#0f172a',
              fontWeight: 600,
              textTransform: 'none',
              fontSize: '1rem',
              background: isDark ? alpha('#ffffff', 0.05) : '#ffffff',
              '&:hover': {
                borderColor: getPrimaryColor(500),
                background: isDark ? alpha(getPrimaryColor(500), 0.1) : alpha(getPrimaryColor(500), 0.05),
              },
            }}
          >
            Continue with Google
          </Button>
          
          <Button
            fullWidth
            variant="outlined"
            startIcon={<GitHubIcon />}
            onClick={() => handleSocialLogin('github')}
            sx={{
              py: 1.5,
              borderRadius: '12px',
              border: `2px solid ${isDark ? '#2d3748' : '#e2e8f0'}`,
              color: isDark ? '#ffffff' : '#0f172a',
              fontWeight: 600,
              textTransform: 'none',
              fontSize: '1rem',
              background: isDark ? alpha('#ffffff', 0.05) : '#ffffff',
              '&:hover': {
                borderColor: getPrimaryColor(500),
                background: isDark ? alpha(getPrimaryColor(500), 0.1) : alpha(getPrimaryColor(500), 0.05),
              },
            }}
          >
            Continue with GitHub
          </Button>
        </Stack>

        <Divider sx={{ mb: 4 }}>
          <Typography
            variant="body2"
            sx={{
              color: isDark ? '#718096' : '#94a3b8',
              px: 2,
            }}
          >
            Or continue with email
          </Typography>
        </Divider>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <Stack spacing={3}>
            {!isLogin && (
              <TextField
                fullWidth
                name="name"
                label="Full Name"
                value={formData.name}
                onChange={handleChange}
                required
                disabled={isLoading}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonIcon sx={{ color: getPrimaryColor(500) }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '12px',
                    background: isDark ? alpha('#ffffff', 0.05) : '#ffffff',
                    borderColor: isDark ? '#2d3748' : '#e2e8f0',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      borderColor: getPrimaryColor(500),
                    },
                    '&.Mui-focused': {
                      borderColor: getPrimaryColor(500),
                      boxShadow: `0 0 0 3px ${alpha(getPrimaryColor(500), 0.2)}`,
                    },
                  },
                }}
              />
            )}

            <TextField
              fullWidth
              name="email"
              type="email"
              label="Email Address"
              value={formData.email}
              onChange={handleChange}
              required
              disabled={isLoading}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <EmailIcon sx={{ color: getPrimaryColor(500) }} />
                  </InputAdornment>
                ),
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '12px',
                  background: isDark ? alpha('#ffffff', 0.05) : '#ffffff',
                  borderColor: isDark ? '#2d3748' : '#e2e8f0',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    borderColor: getPrimaryColor(500),
                  },
                  '&.Mui-focused': {
                    borderColor: getPrimaryColor(500),
                    boxShadow: `0 0 0 3px ${alpha(getPrimaryColor(500), 0.2)}`,
                  },
                },
              }}
            />

            <TextField
              fullWidth
              name="password"
              type={showPassword ? 'text' : 'password'}
              label="Password"
              value={formData.password}
              onChange={handleChange}
              required
              disabled={isLoading}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockIcon sx={{ color: getPrimaryColor(500) }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                      sx={{ color: getPrimaryColor(500) }}
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '12px',
                  background: isDark ? alpha('#ffffff', 0.05) : '#ffffff',
                  borderColor: isDark ? '#2d3748' : '#e2e8f0',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    borderColor: getPrimaryColor(500),
                  },
                  '&.Mui-focused': {
                    borderColor: getPrimaryColor(500),
                    boxShadow: `0 0 0 3px ${alpha(getPrimaryColor(500), 0.2)}`,
                  },
                },
              }}
            />

            {!isLogin && (
              <TextField
                fullWidth
                name="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                label="Confirm Password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                disabled={isLoading}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockIcon sx={{ color: getPrimaryColor(500) }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        edge="end"
                        sx={{ color: getPrimaryColor(500) }}
                      >
                        {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '12px',
                    background: isDark ? alpha('#ffffff', 0.05) : '#ffffff',
                    borderColor: isDark ? '#2d3748' : '#e2e8f0',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      borderColor: getPrimaryColor(500),
                    },
                    '&.Mui-focused': {
                      borderColor: getPrimaryColor(500),
                      boxShadow: `0 0 0 3px ${alpha(getPrimaryColor(500), 0.2)}`,
                    },
                  },
                }}
              />
            )}

            {isLogin && (
              <Box sx={{ textAlign: 'right' }}>
                <Button
                  variant="text"
                  sx={{
                    color: getPrimaryColor(500),
                    fontWeight: 600,
                    fontSize: '0.875rem',
                    '&:hover': {
                      background: 'none',
                      textDecoration: 'underline',
                    },
                  }}
                >
                  Forgot Password?
                </Button>
              </Box>
            )}

            <Button
              type="submit"
              fullWidth
              variant="contained"
              endIcon={<ArrowForwardIcon />}
              disabled={isLoading}
              sx={{
                py: 1.8,
                borderRadius: '12px',
                background: getGradient('accent'),
                color: '#ffffff',
                fontWeight: 700,
                fontSize: '1rem',
                textTransform: 'none',
                boxShadow: `0 6px 20px ${alpha(getPrimaryColor(500), 0.3)}`,
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: `0 10px 30px ${alpha(getPrimaryColor(500), 0.4)}`,
                  background: 'linear-gradient(135deg, #4db5ff 0%, #0077e6 100%)',
                },
                '&:disabled': {
                  opacity: 0.7,
                },
              }}
            >
              {isLoading
                ? (isLogin ? 'Signing In...' : 'Creating Account...')
                : (isLogin ? 'Sign In' : 'Create Account')}
            </Button>
          </Stack>
        </form>

        {/* Footer */}
        <Box sx={{ mt: 4, textAlign: 'center' }}>
          <Typography
            variant="body2"
            sx={{
              color: isDark ? '#a0aec0' : '#64748b',
            }}
          >
            {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
            <Button
              variant="text"
              href={isLogin ? '/signup' : '/login'}
              sx={{
                color: getPrimaryColor(500),
                fontWeight: 600,
                fontSize: '0.875rem',
                p: 0,
                minWidth: 'auto',
                '&:hover': {
                  background: 'none',
                  textDecoration: 'underline',
                },
              }}
            >
              {isLogin ? 'Sign up' : 'Sign in'}
            </Button>
          </Typography>
          
          <Typography
            variant="caption"
            sx={{
              display: 'block',
              mt: 2,
              color: isDark ? '#718096' : '#94a3b8',
              fontSize: '0.75rem',
            }}
          >
            By continuing, you agree to our Terms of Service and Privacy Policy
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
}