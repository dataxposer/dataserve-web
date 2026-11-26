import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Alert, Box, Button, ButtonBase, Divider, IconButton, InputAdornment, Link, Paper, Stack, Typography } from '@mui/material';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import AuthLayout, { AuthField, AuthHeading } from './AuthLayout';
import { useLogin, useResetDemo } from '../../api/hooks';
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from '../../mock/db';
import { ROLE_INFO } from '../../lib/permissions';
import { Mono, UserAvatar } from '../../components/common';
import { useToast } from '../../app/contexts';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [show, setShow] = useState(false);
  const login = useLogin();
  const reset = useResetDemo();
  const toast = useToast();

  const set = (key) => (e) => {
    setForm({ ...form, [key]: e.target.value });
    if (errors[key]) setErrors({ ...errors, [key]: undefined });
  };

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    if (!EMAIL_RE.test(form.email.trim())) next.email = 'Enter a valid email address.';
    if (!form.password) next.password = 'Enter your password.';
    setErrors(next);
    if (Object.keys(next).length) return;
    login.mutate(form);
  };

  const signInAs = (email) => {
    setErrors({});
    setForm({ email, password: DEMO_PASSWORD });
    login.mutate({ email, password: DEMO_PASSWORD });
  };

  return (
    <AuthLayout width={420}>
      <AuthHeading title="Sign in" subtitle="Use the email and password for your DataServe account." />

      <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3 } }}>
        <Box component="form" onSubmit={submit} noValidate>
          <Stack spacing={2.25}>
            {login.error && <Alert severity="error">{login.error.message}</Alert>}
            <AuthField
              id="email"
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              autoFocus
              value={form.email}
              onChange={set('email')}
              error={errors.email}
            />
            <AuthField
              id="password"
              label="Password"
              type={show ? 'text' : 'password'}
              autoComplete="current-password"
              value={form.password}
              onChange={set('password')}
              error={errors.password}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton size="small" edge="end" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>
                        {show ? <VisibilityOffOutlinedIcon sx={{ fontSize: 18 }} /> : <VisibilityOutlinedIcon sx={{ fontSize: 18 }} />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />
            <Button type="submit" variant="contained" fullWidth disabled={login.isPending} sx={{ py: 1.1 }}>
              {login.isPending ? 'Signing in…' : 'Sign in'}
            </Button>
          </Stack>
        </Box>
      </Paper>

      <Typography variant="body2" color="text.secondary" sx={{ mt: 2, textAlign: 'center' }}>
        Don&apos;t have an account? <Link component={RouterLink} to="/signup" underline="hover">Create one</Link>
      </Typography>

      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', mt: 5, mb: 1.5 }}>
        <Divider sx={{ flex: 1 }} />
        <Typography variant="caption" sx={{ whiteSpace: 'nowrap' }}>Or try a demo account</Typography>
        <Divider sx={{ flex: 1 }} />
      </Stack>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1 }}>
        {DEMO_ACCOUNTS.map((a) => (
          <ButtonBase
            key={a.email}
            onClick={() => signInAs(a.email)}
            disabled={login.isPending}
            sx={{
              justifyContent: 'flex-start', gap: 1.25, p: 1.25, textAlign: 'left', borderRadius: 1, border: 1, borderColor: 'divider', bgcolor: 'background.paper',
              transition: 'border-color 120ms, background-color 120ms',
              '&:hover': { borderColor: 'custom.borderStrong', bgcolor: 'action.hover' },
              '&.Mui-focusVisible': { outline: 2, outlineColor: 'primary.main', outlineOffset: 1 },
            }}
          >
            <UserAvatar name={a.name} size={30} />
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="body2" sx={{ fontWeight: 600, lineHeight: 1.3 }} noWrap>{ROLE_INFO[a.role].label}</Typography>
              <Typography variant="caption" component="div" noWrap>{a.name}</Typography>
            </Box>
          </ButtonBase>
        ))}
      </Box>
      <Stack direction="row" sx={{ mt: 1.5, justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="caption">
          Password for all: <Mono sx={{ fontSize: '0.75rem' }}>{DEMO_PASSWORD}</Mono>
        </Typography>
        <Link
          component="button"
          variant="caption"
          underline="hover"
          color="text.secondary"
          disabled={reset.isPending}
          onClick={() => reset.mutate(undefined, { onSuccess: () => toast('Demo data restored') })}
        >
          Reset demo data
        </Link>
      </Stack>
    </AuthLayout>
  );
}
