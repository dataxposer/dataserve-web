import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Typography } from '@mui/material';

export default function NotFound() {
  return (
    <Box sx={{ py: 12, textAlign: 'center' }}>
      <Typography variant="h3" component="h1">Page not found</Typography>
      <Typography color="text.secondary" sx={{ mt: 1, mb: 3 }}>The link may be broken, or the page was removed.</Typography>
      <Button variant="contained" component={RouterLink} to="/app">Go to dashboard</Button>
    </Box>
  );
}
