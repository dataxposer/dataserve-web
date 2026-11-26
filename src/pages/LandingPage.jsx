import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Container, Grid, IconButton, Stack, Tooltip, Typography, Divider } from '@mui/material';
import StorageOutlinedIcon from '@mui/icons-material/StorageOutlined';
import TuneOutlinedIcon from '@mui/icons-material/TuneOutlined';
import KeyOutlinedIcon from '@mui/icons-material/KeyOutlined';
import GroupOutlinedIcon from '@mui/icons-material/GroupOutlined';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import Logo from '../layout/Logo';
import { CodeBlock } from '../components/common';
import { useThemeMode } from '../app/contexts';
import { useSession } from '../app/contexts';

const STEPS = [
  { icon: <StorageOutlinedIcon />, title: 'Connect your database', body: 'PostgreSQL, MySQL, MariaDB or SQL Server. DataServe reads the schema with a read-only user.' },
  { icon: <TuneOutlinedIcon />, title: 'Pick tables and fields', body: 'Choose columns, rename them for the response, add filters and joins. The SQL is generated for you.' },
  { icon: <KeyOutlinedIcon />, title: 'Ship the endpoint', body: 'Get a URL with docs, code samples and a test console. Protect it with API keys or make it public.' },
  { icon: <GroupOutlinedIcon />, title: 'Work as a team', body: 'Invite colleagues as owners, admins, developers or viewers. Every change is in the activity log.' },
];

const SAMPLE = `GET /acme-retail/v1/customers?country=RW&page=1
X-API-Key: ds_live_4f8a…

200 OK
{
  "data": [
    {
      "id": 14,
      "first_name": "Keza",
      "email": "keza.ishimwe14@example.com",
      "country": "RW",
      "status": "active"
    }
  ],
  "meta": { "page": 1, "page_size": 20, "total": 7 }
}`;

export default function LandingPage() {
  const { mode, toggle } = useThemeMode();
  const { user } = useSession();
  return (
    <Box sx={{ minHeight: '100vh' }}>
      <Box component="header" sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
        <Container maxWidth="lg">
          <Stack direction="row" sx={{ py: 1.5, alignItems: 'center', gap: 1 }}>
            <Logo />
            <Box sx={{ flex: 1 }} />
            <Tooltip title={mode === 'dark' ? 'Light theme' : 'Dark theme'}>
              <IconButton onClick={toggle} aria-label="Toggle theme">{mode === 'dark' ? <LightModeOutlinedIcon fontSize="small" /> : <DarkModeOutlinedIcon fontSize="small" />}</IconButton>
            </Tooltip>
            {user ? (
              <Button variant="contained" component={RouterLink} to="/app">Open dashboard</Button>
            ) : (
              <>
                <Button color="inherit" component={RouterLink} to="/login">Sign in</Button>
                <Button variant="contained" component={RouterLink} to="/signup">Create account</Button>
              </>
            )}
          </Stack>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 10 } }}>
        <Grid container spacing={{ xs: 5, md: 8 }} sx={{ alignItems: 'center' }}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Typography variant="h1" sx={{ fontSize: { xs: '2.25rem', md: '2.9rem' } }}>
              Turn database tables into secure REST endpoints.
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mt: 2.5, fontSize: '1.0625rem', maxWidth: 520 }}>
              Connect a database, choose the data you want to share and get a documented JSON API your apps and partners can call. No backend code to write or maintain.
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 4 }}>
              <Button variant="contained" size="large" component={RouterLink} to="/signup">Create an account</Button>
              <Button variant="outlined" size="large" component={RouterLink} to="/login">Try a demo account</Button>
            </Stack>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <CodeBlock code={SAMPLE} maxHeight={480} />
          </Grid>
        </Grid>
      </Container>

      <Divider />
      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 8 } }}>
        <Typography variant="h3" component="h2" sx={{ mb: 4 }}>How it works</Typography>
        <Grid container spacing={4}>
          {STEPS.map((s, i) => (
            <Grid key={s.title} size={{ xs: 12, sm: 6, md: 3 }}>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', color: 'text.secondary', mb: 1.5 }}>
                {s.icon}
                <Typography variant="caption">Step {i + 1}</Typography>
              </Stack>
              <Typography variant="h6" component="h3">{s.title}</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>{s.body}</Typography>
            </Grid>
          ))}
        </Grid>
      </Container>

      <Box component="footer" sx={{ borderTop: 1, borderColor: 'divider', py: 3 }}>
        <Container maxWidth="lg">
          <Typography variant="caption">© {new Date().getFullYear()} DataServe</Typography>
        </Container>
      </Box>
    </Box>
  );
}
