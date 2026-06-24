import {
  Box,
  Button,
  TextField,
  Typography,
  Stack,
  Divider,
  alpha,
  Container,
  Paper,
} from '@mui/material';
import { useState, useRef, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import EmailIcon from '@mui/icons-material/Email';
import PersonIcon from '@mui/icons-material/Person';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import GoogleIcon from '@mui/icons-material/Google';
import GitHubIcon from '@mui/icons-material/GitHub';
import InputAdornment from '@mui/material/InputAdornment';
import { useThemeMode } from '../../../theme/ThemeModeContext';
import { getPrimaryColor, getGradient } from '../../../theme/tokens';

const OTP_LENGTH = 8;
const RESEND_COOLDOWN_SECONDS = 30;

// Mock API calls - replace with your actual API
// Sends an 8-digit code to the given email. For signup, first/last name are
// passed along so the backend can attach them to the pending registration.
const sendOtp = async ({ email }) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      console.log(`Mock OTP sent to ${email}`);
      resolve({ success: true });
    }, 800);
  });
};

// Verifies the 8-digit code and completes login/signup.
const verifyOtp = async ({ email, otp, firstName, lastName }) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (otp.length !== OTP_LENGTH) {
        reject(new Error('Invalid verification code'));
        return;
      }
      resolve({
        token: 'mock-jwt-token',
        user: { email, firstName, lastName },
      });
    }, 1000);
  });
};

export default function AuthForm({ mode = 'login' }) {
  const { mode: themeMode } = useThemeMode();
  const isDark = themeMode === 'dark';
  const isLogin = mode === 'login';

  // 'details' = collecting email (+ name for signup), 'otp' = entering the code
  const [step, setStep] = useState('details');
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
  });
  const [otpDigits, setOtpDigits] = useState(Array(OTP_LENGTH).fill(''));
  const [resendCooldown, setResendCooldown] = useState(0);
  const otpRefs = useRef([]);

  // Reset the whole flow if this form is reused for the other mode
  useEffect(() => {
    setStep('details');
    setFormData({ firstName: '', lastName: '', email: '' });
    setOtpDigits(Array(OTP_LENGTH).fill(''));
    setResendCooldown(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  // Resend cooldown ticker
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  // Focus the first OTP box whenever we land on the otp step
  useEffect(() => {
    if (step === 'otp') {
      otpRefs.current[0]?.focus();
    }
  }, [step]);

  const sendOtpMutation = useMutation({
    mutationFn: sendOtp,
    onSuccess: () => {
      setStep('otp');
      setOtpDigits(Array(OTP_LENGTH).fill(''));
      setResendCooldown(RESEND_COOLDOWN_SECONDS);
    },
  });

  const verifyOtpMutation = useMutation({
    mutationFn: verifyOtp,
    onSuccess: (data) => {
      console.log(`${isLogin ? 'Login' : 'Registration'} successful:`, data);
      // Handle success here (store token, redirect, etc.)
    },
  });

  const isSendingOtp = sendOtpMutation.isPending;
  const isVerifying = verifyOtpMutation.isPending;

  // Auto-submit once all 8 digits are filled in
  useEffect(() => {
    const code = otpDigits.join('');
    if (
      code.length === OTP_LENGTH &&
      step === 'otp' &&
      !verifyOtpMutation.isPending &&
      !verifyOtpMutation.isSuccess
    ) {
      verifyOtpMutation.mutate({
        email: formData.email,
        otp: code,
        firstName: formData.firstName,
        lastName: formData.lastName,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [otpDigits]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSendOtp = (e) => {
    e.preventDefault();
    sendOtpMutation.mutate({
      email: formData.email,
      firstName: formData.firstName,
      lastName: formData.lastName,
    });
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    const code = otpDigits.join('');
    if (code.length !== OTP_LENGTH) return;
    verifyOtpMutation.mutate({
      email: formData.email,
      otp: code,
      firstName: formData.firstName,
      lastName: formData.lastName,
    });
  };

  const handleResend = () => {
    if (resendCooldown > 0) return;
    sendOtpMutation.mutate({
      email: formData.email,
      firstName: formData.firstName,
      lastName: formData.lastName,
    });
  };

  const handleBackToDetails = () => {
    setStep('details');
    setOtpDigits(Array(OTP_LENGTH).fill(''));
    verifyOtpMutation.reset();
  };

  const handleOtpChange = (index, e) => {
    const digit = e.target.value.replace(/[^0-9]/g, '').slice(-1);
    setOtpDigits((prev) => {
      const next = [...prev];
      next[index] = digit;
      return next;
    });
    if (digit && index < OTP_LENGTH - 1) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/[^0-9]/g, '').slice(0, OTP_LENGTH);
    if (!pasted) return;
    const next = Array(OTP_LENGTH).fill('');
    for (let i = 0; i < pasted.length; i += 1) next[i] = pasted[i];
    setOtpDigits(next);
    otpRefs.current[Math.min(pasted.length, OTP_LENGTH - 1)]?.focus();
  };

  const handleSocialLogin = (provider) => {
    console.log(`Logging in with ${provider}`);
    // Implement social login
  };

  const fieldSx = {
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
  };

  const otpBoxSx = {
    width: { xs: 36, sm: 48 },
    '& .MuiOutlinedInput-root': {
      borderRadius: '12px',
      background: isDark ? alpha('#ffffff', 0.05) : '#ffffff',
      transition: 'all 0.3s ease',
      '& input': {
        textAlign: 'center',
        fontSize: { xs: '1.1rem', sm: '1.5rem' },
        fontWeight: 700,
        padding: { xs: '10px 0', sm: '14px 0' },
        color: isDark ? '#ffffff' : getPrimaryColor(900),
      },
      '&:hover': {
        borderColor: getPrimaryColor(500),
      },
      '&.Mui-focused': {
        borderColor: getPrimaryColor(500),
        boxShadow: `0 0 0 3px ${alpha(getPrimaryColor(500), 0.2)}`,
      },
    },
  };

  const activeError = sendOtpMutation.isError
    ? sendOtpMutation.error?.message || 'Could not send the code. Please try again.'
    : verifyOtpMutation.isError
    ? verifyOtpMutation.error?.message || 'That code is incorrect or has expired.'
    : null;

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
              {step === 'otp'
                ? 'Check Your Email'
                : isLogin
                ? 'Welcome Back'
                : 'Create Account'}
            </Typography>
            <Typography
              variant="body1"
              sx={{
                color: isDark ? '#a0aec0' : '#64748b',
                textAlign: 'center',
              }}
            >
              {step === 'otp' ? (
                <>
                  We sent an {OTP_LENGTH}-digit code to{' '}
                  <Box component="span" sx={{ fontWeight: 600, color: isDark ? '#ffffff' : getPrimaryColor(800) }}>
                    {formData.email}
                  </Box>
                </>
              ) : isLogin ? (
                'Sign in to access your DataServe dashboard'
              ) : (
                'Join DataServe and start building APIs instantly'
              )}
            </Typography>
          </Stack>
        </Stack>

        {step === 'details' && (
          <>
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

            {/* Step 1: email (+ name for signup) */}
            <form onSubmit={handleSendOtp}>
              <Stack spacing={3}>
                {!isLogin && (
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <TextField
                      fullWidth
                      name="firstName"
                      label="First Name"
                      value={formData.firstName}
                      onChange={handleChange}
                      required
                      disabled={isSendingOtp}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <PersonIcon sx={{ color: getPrimaryColor(500) }} />
                          </InputAdornment>
                        ),
                      }}
                      sx={fieldSx}
                    />
                    <TextField
                      fullWidth
                      name="lastName"
                      label="Last Name"
                      value={formData.lastName}
                      onChange={handleChange}
                      required
                      disabled={isSendingOtp}
                      sx={fieldSx}
                    />
                  </Stack>
                )}

                <TextField
                  fullWidth
                  name="email"
                  type="email"
                  label="Email Address"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  disabled={isSendingOtp}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <EmailIcon sx={{ color: getPrimaryColor(500) }} />
                      </InputAdornment>
                    ),
                  }}
                  sx={fieldSx}
                />

                {activeError && (
                  <Typography variant="body2" sx={{ color: '#ef4444', textAlign: 'center' }}>
                    {activeError}
                  </Typography>
                )}

                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  endIcon={<ArrowForwardIcon />}
                  disabled={isSendingOtp}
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
                  {isSendingOtp ? 'Sending Code...' : 'Send Verification Code'}
                </Button>
              </Stack>
            </form>
          </>
        )}

        {step === 'otp' && (
          <form onSubmit={handleVerifyOtp}>
            <Stack spacing={4}>
              <Stack
                direction="row"
                spacing={{ xs: 1, sm: 1.5 }}
                justifyContent="center"
                onPaste={handleOtpPaste}
              >
                {otpDigits.map((digit, index) => (
                  <TextField
                    key={index}
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e)}
                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                    disabled={isVerifying}
                    inputRef={(el) => (otpRefs.current[index] = el)}
                    inputProps={{
                      inputMode: 'numeric',
                      maxLength: 1,
                      'aria-label': `Digit ${index + 1} of verification code`,
                    }}
                    sx={otpBoxSx}
                  />
                ))}
              </Stack>

              {activeError && (
                <Typography variant="body2" sx={{ color: '#ef4444', textAlign: 'center', mt: -2 }}>
                  {activeError}
                </Typography>
              )}

              <Button
                type="submit"
                fullWidth
                variant="contained"
                endIcon={<ArrowForwardIcon />}
                disabled={isVerifying || otpDigits.join('').length !== OTP_LENGTH}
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
                {isVerifying
                  ? isLogin
                    ? 'Signing In...'
                    : 'Creating Account...'
                  : isLogin
                  ? 'Verify & Sign In'
                  : 'Verify & Create Account'}
              </Button>

              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Button
                  startIcon={<ArrowBackIcon />}
                  onClick={handleBackToDetails}
                  disabled={isVerifying}
                  sx={{
                    color: isDark ? '#a0aec0' : '#64748b',
                    fontWeight: 600,
                    fontSize: '0.875rem',
                    textTransform: 'none',
                    '&:hover': { background: 'none', textDecoration: 'underline' },
                  }}
                >
                  Edit details
                </Button>

                <Button
                  onClick={handleResend}
                  disabled={resendCooldown > 0 || isSendingOtp}
                  sx={{
                    color: getPrimaryColor(500),
                    fontWeight: 600,
                    fontSize: '0.875rem',
                    textTransform: 'none',
                    '&:hover': { background: 'none', textDecoration: 'underline' },
                  }}
                >
                  {resendCooldown > 0 ? `Resend code (${resendCooldown}s)` : 'Resend code'}
                </Button>
              </Stack>
            </Stack>
          </form>
        )}

        {/* Footer */}
        <Box sx={{ mt: 4, textAlign: 'center' }}>
          {step === 'details' && (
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
          )}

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