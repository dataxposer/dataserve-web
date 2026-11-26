import { Box, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

export default function Logo({ to = '/', size = 'md' }) {
  const box = size === 'sm' ? 22 : 26;
  return (
    <Stack component={RouterLink} to={to} direction="row" spacing={1} sx={{ alignItems: 'center', textDecoration: 'none', color: 'text.primary' }}>
      <Box sx={{ width: box, height: box, borderRadius: 1, bgcolor: 'text.primary', color: 'background.paper', display: 'grid', placeItems: 'center' }}>
        <svg width={box * 0.6} height={box * 0.6} viewBox="0 0 16 16" fill="none" aria-hidden>
          <ellipse cx="8" cy="3.5" rx="5.5" ry="2" stroke="currentColor" strokeWidth="1.6" />
          <path d="M2.5 3.5v9c0 1.1 2.46 2 5.5 2s5.5-.9 5.5-2v-9M2.5 8c0 1.1 2.46 2 5.5 2s5.5-.9 5.5-2" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      </Box>
      <Typography sx={{ fontWeight: 650, fontSize: size === 'sm' ? '0.95rem' : '1.05rem', letterSpacing: '-0.01em' }}>DataServe</Typography>
    </Stack>
  );
}
