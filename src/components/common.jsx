import { useState } from 'react';
import { Avatar, Box, Button, Chip, CircularProgress, IconButton, Paper, Stack, Tooltip, Typography, Alert } from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import CheckIcon from '@mui/icons-material/Check';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { Link as RouterLink } from 'react-router-dom';
import { ROLE_INFO } from '../lib/permissions';

export function PageHeader({ title, description, actions, back, children }) {
  return (
    <Box sx={{ mb: 3 }}>
      {back && (
        <Button component={RouterLink} to={back.to} size="small" startIcon={<ArrowBackIcon sx={{ fontSize: 16 }} />} sx={{ ml: -1, mb: 1, color: 'text.secondary' }}>
          {back.label}
        </Button>
      )}
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: { sm: 'flex-start' }, justifyContent: 'space-between' }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h4" component="h1" sx={{ wordBreak: 'break-word' }}>
            {title}
          </Typography>
          {description && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, maxWidth: 720 }}>
              {description}
            </Typography>
          )}
          {children}
        </Box>
        {actions && <Stack direction="row" spacing={1} sx={{ flexShrink: 0, flexWrap: 'wrap', rowGap: 1 }}>{actions}</Stack>}
      </Stack>
    </Box>
  );
}

export function Section({ title, description, actions, children, sx, padding = 2.5 }) {
  return (
    <Paper variant="outlined" sx={{ ...sx }}>
      {(title || actions) && (
        <Stack direction="row" sx={{ px: 2.5, pt: 2, pb: description ? 1.5 : 1, alignItems: 'flex-start', justifyContent: 'space-between', gap: 2 }}>
          <Box>
            {title && <Typography variant="h6" component="h2">{title}</Typography>}
            {description && <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>{description}</Typography>}
          </Box>
          {actions}
        </Stack>
      )}
      <Box sx={{ px: padding, pb: padding, pt: title ? 0.5 : padding }}>{children}</Box>
    </Paper>
  );
}

export function EmptyState({ icon, title, description, action }) {
  return (
    <Paper variant="outlined" sx={{ py: 7, px: 3, textAlign: 'center', borderStyle: 'dashed' }}>
      {icon && <Box sx={{ color: 'text.disabled', mb: 1.5, '& svg': { fontSize: 36 } }}>{icon}</Box>}
      <Typography variant="h6">{title}</Typography>
      {description && <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, maxWidth: 440, mx: 'auto' }}>{description}</Typography>}
      {action && <Box sx={{ mt: 2.5 }}>{action}</Box>}
    </Paper>
  );
}

export function Loading({ label = 'Loading…', height = 240 }) {
  return (
    <Stack spacing={1.5} sx={{ height, alignItems: 'center', justifyContent: 'center', color: 'text.secondary' }}>
      <CircularProgress size={22} thickness={5} />
      <Typography variant="body2">{label}</Typography>
    </Stack>
  );
}

export function ErrorState({ error, onRetry }) {
  return (
    <Alert severity="error" action={onRetry && <Button color="inherit" size="small" onClick={onRetry}>Retry</Button>}>
      {error?.message ?? 'Something went wrong.'}
    </Alert>
  );
}

export function StatusDot({ color = 'success', label }) {
  return (
    <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center', display: 'inline-flex' }}>
      <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: `${color}.main`, flexShrink: 0 }} />
      <Typography variant="body2" component="span">{label}</Typography>
    </Stack>
  );
}

export function MethodBadge({ method = 'GET' }) {
  return (
    <Box
      component="span"
      sx={{ fontFamily: (t) => t.palette.custom.mono, fontSize: '0.6875rem', fontWeight: 700, px: 0.75, py: 0.25, borderRadius: 0.75, color: 'success.main', border: 1, borderColor: 'divider', bgcolor: 'custom.subtle', letterSpacing: '0.03em', flexShrink: 0 }}
    >
      {method}
    </Box>
  );
}

export function Mono({ children, sx }) {
  return (
    <Box component="span" sx={{ fontFamily: (t) => t.palette.custom.mono, fontSize: '0.8125rem', ...sx }}>
      {children}
    </Box>
  );
}

export function RoleChip({ role }) {
  return <Chip size="small" variant="outlined" label={ROLE_INFO[role]?.label ?? role} />;
}

export function UserAvatar({ name = '?', size = 28 }) {
  const initials = name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();
  return (
    <Avatar sx={{ width: size, height: size, fontSize: size * 0.4, bgcolor: 'custom.subtle', color: 'text.secondary', border: 1, borderColor: 'divider' }}>
      {initials}
    </Avatar>
  );
}

export function CopyButton({ value, label = 'Copy', size = 'small' }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard unavailable
    }
  };
  return (
    <Tooltip title={copied ? 'Copied' : label}>
      <IconButton size={size} onClick={copy} aria-label={label}>
        {copied ? <CheckIcon sx={{ fontSize: 16 }} color="success" /> : <ContentCopyIcon sx={{ fontSize: 16 }} />}
      </IconButton>
    </Tooltip>
  );
}

/** Read-only value with a copy button, e.g. a URL or key. */
export function CopyField({ value, sx }) {
  return (
    <Stack direction="row" sx={{ alignItems: 'center', border: 1, borderColor: 'divider', borderRadius: 1, bgcolor: 'custom.code', pl: 1.5, pr: 0.5, py: 0.5, minWidth: 0, ...sx }}>
      <Mono sx={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{value}</Mono>
      <CopyButton value={value} />
    </Stack>
  );
}

export function CodeBlock({ code, maxHeight = 420, language }) {
  return (
    <Box sx={{ position: 'relative', border: 1, borderColor: 'divider', borderRadius: 1, bgcolor: 'custom.code' }}>
      <Stack direction="row" sx={{ position: 'absolute', top: 4, right: 4, alignItems: 'center', gap: 0.5 }}>
        {language && <Typography variant="caption" sx={{ fontFamily: (t) => t.palette.custom.mono }}>{language}</Typography>}
        <CopyButton value={code} />
      </Stack>
      <Box
        component="pre"
        sx={{ m: 0, p: 2, pr: 6, overflow: 'auto', maxHeight, fontSize: '0.8125rem', lineHeight: 1.6, fontFamily: (t) => t.palette.custom.mono, color: 'text.primary', whiteSpace: 'pre' }}
      >
        {code}
      </Box>
    </Box>
  );
}

/** Label/value rows for detail panels. */
export function DetailList({ items }) {
  return (
    <Box component="dl" sx={{ m: 0, display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '160px 1fr' }, rowGap: { xs: 0.25, sm: 1.25 }, columnGap: 2 }}>
      {items.filter(Boolean).map(([label, value], i) => (
        <Box key={i} sx={{ display: 'contents' }}>
          <Typography component="dt" variant="body2" color="text.secondary" sx={{ mt: { xs: 1, sm: 0 } }}>{label}</Typography>
          <Typography component="dd" variant="body2" sx={{ m: 0, minWidth: 0, wordBreak: 'break-word' }}>{value}</Typography>
        </Box>
      ))}
    </Box>
  );
}

export function StatCard({ label, value, hint, to }) {
  return (
    <Paper
      variant="outlined"
      component={to ? RouterLink : 'div'}
      to={to}
      sx={{ p: 2, display: 'block', textDecoration: 'none', color: 'inherit', transition: 'border-color 120ms', ...(to && { '&:hover': { borderColor: 'custom.borderStrong' } }) }}
    >
      <Typography variant="body2" color="text.secondary">{label}</Typography>
      <Typography sx={{ fontSize: '1.625rem', fontWeight: 600, mt: 0.5, letterSpacing: '-0.02em' }}>{value}</Typography>
      {hint && <Typography variant="caption">{hint}</Typography>}
    </Paper>
  );
}
