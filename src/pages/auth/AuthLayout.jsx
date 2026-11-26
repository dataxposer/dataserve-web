import { Box, IconButton, Stack, TextField, Tooltip, Typography } from '@mui/material';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import Logo from '../../layout/Logo';
import { useThemeMode } from '../../app/contexts';

export default function AuthLayout({ children, width = 400 }) {
  const { mode, toggle } = useThemeMode();
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Stack direction="row" sx={{ px: { xs: 2, sm: 3 }, py: 2, alignItems: 'center', justifyContent: 'space-between' }}>
        <Logo />
        <Tooltip title={mode === 'dark' ? 'Light theme' : 'Dark theme'}>
          <IconButton onClick={toggle} aria-label="Toggle theme">
            {mode === 'dark' ? <LightModeOutlinedIcon fontSize="small" /> : <DarkModeOutlinedIcon fontSize="small" />}
          </IconButton>
        </Tooltip>
      </Stack>
      <Box sx={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: { sm: 'center' }, px: 2, pt: { xs: 3, sm: 0 }, pb: { xs: 6, sm: 10 } }}>
        <Box sx={{ width: '100%', maxWidth: width }}>{children}</Box>
      </Box>
    </Box>
  );
}

export function AuthHeading({ title, subtitle }) {
  return (
    <Box sx={{ mb: 3 }}>
      <Typography variant="h4" component="h1">{title}</Typography>
      {subtitle && <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>{subtitle}</Typography>}
    </Box>
  );
}

/** Text field with its label above the input instead of floating inside it. */
export function AuthField({ label, id, error, helperText, aside, ...props }) {
  return (
    <Box>
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'baseline', mb: 0.75 }}>
        <Typography component="label" htmlFor={id} variant="body2" sx={{ fontWeight: 500 }}>{label}</Typography>
        {aside}
      </Stack>
      <TextField
        id={id}
        error={!!error}
        helperText={error || helperText}
        {...props}
        slotProps={{ ...props.slotProps, htmlInput: { style: { padding: '10px 12px' }, ...props.slotProps?.htmlInput } }}
      />
    </Box>
  );
}
