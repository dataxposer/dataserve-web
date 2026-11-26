import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Alert, Box, Button, Link, Paper, Stack, Typography } from '@mui/material';
import AuthLayout, { AuthField, AuthHeading } from './AuthLayout';
import { useSignup } from '../../api/hooks';

export default function SignupPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [mismatch, setMismatch] = useState(false);
  const signup = useSignup();
  const fields = signup.error?.fields ?? {};
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) {
      setMismatch(true);
      return;
    }
    setMismatch(false);
    signup.mutate({ name: form.name, email: form.email, password: form.password });
  };

  return (
    <AuthLayout width={420}>
      <AuthHeading
        title="Create your account"
        subtitle="Invited by a teammate? Use the email they invited, and the invitation will be waiting for you."
      />
      <Paper variant="outlined" sx={{ p: { xs: 2.5, sm: 3 } }}>
        <Box component="form" onSubmit={submit} noValidate>
          <Stack spacing={2.25}>
            {signup.error && !Object.keys(fields).length && <Alert severity="error">{signup.error.message}</Alert>}
            <AuthField id="name" label="Full name" autoComplete="name" autoFocus value={form.name} onChange={set('name')} error={fields.name} />
            <AuthField id="email" label="Work email" type="email" autoComplete="email" placeholder="you@company.com" value={form.email} onChange={set('email')} error={fields.email} />
            <AuthField id="password" label="Password" type="password" autoComplete="new-password" value={form.password} onChange={set('password')} error={fields.password} helperText="At least 8 characters." />
            <AuthField id="confirm" label="Confirm password" type="password" autoComplete="new-password" value={form.confirm} onChange={set('confirm')} error={mismatch && 'Passwords do not match.'} />
            <Button type="submit" variant="contained" fullWidth disabled={signup.isPending} sx={{ py: 1.1 }}>
              {signup.isPending ? 'Creating account…' : 'Create account'}
            </Button>
          </Stack>
        </Box>
      </Paper>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 2, textAlign: 'center' }}>
        Already have an account? <Link component={RouterLink} to="/login" underline="hover">Sign in</Link>
      </Typography>
    </AuthLayout>
  );
}
