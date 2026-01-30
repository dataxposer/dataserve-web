import {
  Box,
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Stack,
  alpha,
} from '@mui/material';
import DashboardLayout from '../../dashboard/pages/DashboardLayout';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import BusinessIcon from '@mui/icons-material/Business';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { useThemeMode } from '../../../theme/ThemeModeContext';
import { getPrimaryColor, getGradient } from '../../../theme/tokens';

// Mock API function
const createOrganization = async (orgData) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ success: true, organization: orgData });
    }, 1000);
  });
};

export default function CreateOrganization() {
  const { mode } = useThemeMode();
  const navigate = useNavigate();
  const isDark = mode === 'dark';
  const [formData, setFormData] = useState({
    name: '',
    description: '',
  });

  const createOrgMutation = useMutation({
    mutationFn: createOrganization,
    onSuccess: (data) => {
      localStorage.setItem('current_org', data.organization.name);
      navigate('/dashboard');
    },
    onError: (error) => {
      console.error('Failed to create organization:', error);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createOrgMutation.mutate(formData);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <DashboardLayout title="Create Organization">
      <Box sx={{ width: '100%', maxWidth: '100%', overflowX: 'hidden', px: { xs: 1, sm: 2 } }}>
        <Container maxWidth="md" sx={{ width: '100%', px: { xs: 0, sm: 2 } }}>
          <Paper
            elevation={0}
            sx={{
              p: { xs: 3, md: 5 },
              borderRadius: '24px',
              background: isDark
                ? 'linear-gradient(180deg, #112240 0%, #0a1929 100%)'
                : 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)',
              border: `1px solid ${alpha(isDark ? '#2d3748' : '#e2e8f0', 0.5)}`,
              boxShadow: `0 20px 60px ${alpha(isDark ? '#000000' : getPrimaryColor(500), 0.15)}`,
              width: '100%',
              maxWidth: '100%',
            }}
          >
            <Stack spacing={4} alignItems="center">
              {/* Header */}
              <Stack spacing={2} alignItems="center" textAlign="center" sx={{ width: '100%' }}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 80,
                    height: 80,
                    borderRadius: '20px',
                    background: getGradient('accent'),
                    mb: 2,
                  }}
                >
                  <BusinessIcon sx={{ fontSize: 40, color: '#ffffff' }} />
                </Box>
                
                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: 700,
                    background: isDark
                      ? `linear-gradient(135deg, #ffffff 0%, ${getPrimaryColor(300)} 100%)`
                      : `linear-gradient(135deg, ${getPrimaryColor(900)} 0%, ${getPrimaryColor(600)} 100%)`,
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                    fontSize: { xs: '1.75rem', sm: '2.25rem' },
                    wordBreak: 'break-word',
                    width: '100%',
                  }}
                >
                  Create Organization
                </Typography>
                
                <Typography
                  variant="h6"
                  sx={{
                    color: isDark ? '#a0aec0' : '#64748b',
                    fontWeight: 400,
                    maxWidth: '100%',
                    fontSize: { xs: '1rem', sm: '1.25rem' },
                    wordBreak: 'break-word',
                    px: { xs: 1, sm: 0 },
                  }}
                >
                  Organizations help you manage team members, data sources, and billing.
                  You can invite team members after creation.
                </Typography>
              </Stack>

              {/* Form */}
              <form onSubmit={handleSubmit} style={{ width: '100%' }}>
                <Stack spacing={3}>
                  <TextField
                    fullWidth
                    name="name"
                    label="Organization Name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    disabled={createOrgMutation.isPending}
                    placeholder="e.g., Blisso...."
                    InputProps={{
                      startAdornment: (
                        <BusinessIcon sx={{ mr: 1, color: getPrimaryColor(500) }} />
                      ),
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '12px',
                        background: isDark ? alpha('#ffffff', 0.05) : '#ffffff',
                        borderColor: isDark ? '#2d3748' : '#e2e8f0',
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
                    name="description"
                    label="Description (Optional)"
                    value={formData.description}
                    onChange={handleChange}
                    multiline
                    rows={4}
                    disabled={createOrgMutation.isPending}
                    placeholder="Tell us about your organization..."
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '12px',
                        background: isDark ? alpha('#ffffff', 0.05) : '#ffffff',
                        borderColor: isDark ? '#2d3748' : '#e2e8f0',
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

                  <Button
                    type="submit"
                    fullWidth
                    variant="contained"
                    endIcon={<ArrowForwardIcon />}
                    disabled={createOrgMutation.isPending}
                    sx={{
                      py: 1.8,
                      borderRadius: '12px',
                      background: getGradient('accent'),
                      color: '#ffffff',
                      fontWeight: 700,
                      fontSize: '1rem',
                      textTransform: 'none',
                      boxShadow: `0 6px 20px ${alpha(getPrimaryColor(500), 0.3)}`,
                      transition: 'all 0.3s ease',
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
                    {createOrgMutation.isPending ? 'Creating...' : 'Create Organization'}
                  </Button>
                </Stack>
              </form>

              {/* Features */}
              <Stack spacing={2} sx={{ width: '100%', mt: 4 }}>
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 600,
                    color: isDark ? '#ffffff' : getPrimaryColor(900),
                    fontSize: { xs: '1.25rem', sm: '1.5rem' },
                    wordBreak: 'break-word',
                  }}
                >
                  What you get with an organization:
                </Typography>
                
                {[
                  'Unlimited API endpoints',
                  'Team collaboration tools',
                  'Advanced analytics dashboard',
                  'Custom domain support',
                  'Priority support',
                ].map((feature, index) => (
                  <Box
                    key={index}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                      p: 2,
                      borderRadius: '8px',
                      background: isDark ? alpha('#ffffff', 0.03) : alpha(getPrimaryColor(500), 0.03),
                      width: '100%',
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 24,
                        height: 24,
                        borderRadius: '6px',
                        background: alpha(getPrimaryColor(500), 0.1),
                        color: getPrimaryColor(500),
                        flexShrink: 0,
                      }}
                    >
                      ✓
                    </Box>
                    <Typography
                      variant="body1"
                      sx={{
                        color: isDark ? '#e2e8f0' : '#0f172a',
                        wordBreak: 'break-word',
                      }}
                    >
                      {feature}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            </Stack>
          </Paper>
        </Container>
      </Box>
    </DashboardLayout>
  );
}