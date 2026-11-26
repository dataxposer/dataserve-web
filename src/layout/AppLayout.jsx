import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  AppBar, Badge, Box, Divider, Drawer, IconButton, List, ListItemButton, ListItemIcon, ListItemText, ListSubheader,
  Menu, MenuItem, Stack, Toolbar, Typography, useMediaQuery, Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Tooltip,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import MenuIcon from '@mui/icons-material/Menu';
import SpaceDashboardOutlinedIcon from '@mui/icons-material/SpaceDashboardOutlined';
import StorageOutlinedIcon from '@mui/icons-material/StorageOutlined';
import ApiOutlinedIcon from '@mui/icons-material/ApiOutlined';
import KeyOutlinedIcon from '@mui/icons-material/KeyOutlined';
import GroupOutlinedIcon from '@mui/icons-material/GroupOutlined';
import HistoryOutlinedIcon from '@mui/icons-material/HistoryOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import UnfoldMoreIcon from '@mui/icons-material/UnfoldMore';
import CheckIcon from '@mui/icons-material/Check';
import AddIcon from '@mui/icons-material/Add';
import LogoutIcon from '@mui/icons-material/Logout';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import Logo from './Logo';
import { useSession } from '../app/contexts';
import { useThemeMode } from '../app/contexts';
import { useCreateOrg, useLogout } from '../api/hooks';
import { ROLE_INFO } from '../lib/permissions';
import { UserAvatar } from '../components/common';
import { useToast } from '../app/contexts';

const WIDTH = 248;

const NAV = [
  { group: null, items: [{ to: '/app', label: 'Overview', icon: <SpaceDashboardOutlinedIcon />, end: true }] },
  {
    group: 'Build',
    items: [
      { to: '/app/sources', label: 'Data sources', icon: <StorageOutlinedIcon /> },
      { to: '/app/endpoints', label: 'Endpoints', icon: <ApiOutlinedIcon /> },
      { to: '/app/keys', label: 'API keys', icon: <KeyOutlinedIcon /> },
    ],
  },
  {
    group: 'Organization',
    items: [
      { to: '/app/members', label: 'Members & roles', icon: <GroupOutlinedIcon /> },
      { to: '/app/activity', label: 'Activity', icon: <HistoryOutlinedIcon />, permission: 'activity.view' },
      { to: '/app/settings', label: 'Settings', icon: <SettingsOutlinedIcon /> },
    ],
  },
];

export function OrgAvatar({ name, size = 26 }) {
  return (
    <Box sx={{ width: size, height: size, borderRadius: 1, bgcolor: 'custom.subtle', border: 1, borderColor: 'divider', display: 'grid', placeItems: 'center', fontSize: size * 0.42, fontWeight: 650, color: 'text.secondary', flexShrink: 0 }}>
      {name?.[0]?.toUpperCase()}
    </Box>
  );
}

export function CreateOrgDialog({ open, onClose, onCreated }) {
  const [name, setName] = useState('');
  const create = useCreateOrg();
  const submit = (e) => {
    e.preventDefault();
    create.mutate({ name }, {
      onSuccess: (org) => {
        setName('');
        onCreated?.(org);
        onClose();
      },
    });
  };
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth component="form" onSubmit={submit}>
      <DialogTitle>Create organization</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Organizations hold data sources, endpoints and API keys. You will be its owner and can invite your team.
        </Typography>
        <TextField autoFocus label="Organization name" placeholder="e.g. Acme Retail" value={name} onChange={(e) => setName(e.target.value)} error={!!create.error?.fields?.name} helperText={create.error?.fields?.name} />
      </DialogContent>
      <DialogActions>
        <Button color="inherit" onClick={onClose}>Cancel</Button>
        <Button type="submit" variant="contained" disabled={create.isPending || !name.trim()}>{create.isPending ? 'Creating…' : 'Create'}</Button>
      </DialogActions>
    </Dialog>
  );
}

function OrgSwitcher() {
  const { org, role, memberships, switchOrg } = useSession();
  const [anchor, setAnchor] = useState(null);
  const [creating, setCreating] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  const choose = (id) => {
    setAnchor(null);
    if (id !== org.id) {
      switchOrg(id);
      navigate('/app');
    }
  };

  return (
    <>
      <ListItemButton onClick={(e) => setAnchor(e.currentTarget)} sx={{ px: 1, py: 0.75, border: 1, borderColor: 'divider' }} aria-label="Switch organization">
        <OrgAvatar name={org?.name} />
        <Box sx={{ ml: 1.25, flex: 1, minWidth: 0 }}>
          <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>{org?.name}</Typography>
          <Typography variant="caption" component="div" noWrap>{ROLE_INFO[role]?.label}</Typography>
        </Box>
        <UnfoldMoreIcon sx={{ fontSize: 18, color: 'text.disabled' }} />
      </ListItemButton>
      <Menu anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)} slotProps={{ paper: { sx: { width: 260 } } }}>
        <ListSubheader sx={{ lineHeight: '32px', fontSize: '0.75rem', bgcolor: 'transparent' }}>Organizations</ListSubheader>
        {memberships.map((m) => (
          <MenuItem key={m.org.id} onClick={() => choose(m.org.id)} selected={m.org.id === org?.id}>
            <OrgAvatar name={m.org.name} size={22} />
            <Box sx={{ ml: 1.25, flex: 1, minWidth: 0 }}>
              <Typography variant="body2" noWrap>{m.org.name}</Typography>
              <Typography variant="caption">{ROLE_INFO[m.role].label}</Typography>
            </Box>
            {m.org.id === org?.id && <CheckIcon sx={{ fontSize: 16, ml: 1 }} />}
          </MenuItem>
        ))}
        <Divider />
        <MenuItem onClick={() => { setAnchor(null); setCreating(true); }}>
          <AddIcon sx={{ fontSize: 18, mr: 1.25, color: 'text.secondary' }} /> Create organization
        </MenuItem>
      </Menu>
      <CreateOrgDialog
        open={creating}
        onClose={() => setCreating(false)}
        onCreated={(o) => {
          switchOrg(o.id);
          navigate('/app');
          toast(`Created ${o.name}`);
        }}
      />
    </>
  );
}

function UserMenu() {
  const { user, invitations } = useSession();
  const { mode, toggle } = useThemeMode();
  const [anchor, setAnchor] = useState(null);
  const logout = useLogout();
  const navigate = useNavigate();

  return (
    <>
      <ListItemButton onClick={(e) => setAnchor(e.currentTarget)} sx={{ px: 1, py: 0.75 }} aria-label="Account menu">
        <Badge color="primary" variant="dot" invisible={!invitations.length}>
          <UserAvatar name={user.name} />
        </Badge>
        <Box sx={{ ml: 1.25, minWidth: 0 }}>
          <Typography variant="body2" sx={{ fontWeight: 500 }} noWrap>{user.name}</Typography>
          <Typography variant="caption" component="div" noWrap>{user.email}</Typography>
        </Box>
      </ListItemButton>
      <Menu anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)} anchorOrigin={{ vertical: 'top', horizontal: 'left' }} transformOrigin={{ vertical: 'bottom', horizontal: 'left' }}>
        {invitations.length > 0 && (
          <MenuItem onClick={() => { setAnchor(null); navigate('/welcome'); }}>
            <MailOutlineIcon sx={{ fontSize: 18, mr: 1.25 }} /> Invitations ({invitations.length})
          </MenuItem>
        )}
        <MenuItem onClick={() => { setAnchor(null); navigate('/app/settings'); }}>
          <SettingsOutlinedIcon sx={{ fontSize: 18, mr: 1.25 }} /> Account settings
        </MenuItem>
        <MenuItem onClick={toggle}>
          {mode === 'dark' ? <LightModeOutlinedIcon sx={{ fontSize: 18, mr: 1.25 }} /> : <DarkModeOutlinedIcon sx={{ fontSize: 18, mr: 1.25 }} />}
          {mode === 'dark' ? 'Light theme' : 'Dark theme'}
        </MenuItem>
        <Divider />
        <MenuItem onClick={() => { setAnchor(null); logout.mutate(); }}>
          <LogoutIcon sx={{ fontSize: 18, mr: 1.25 }} /> Sign out
        </MenuItem>
      </Menu>
    </>
  );
}

function SidebarContent({ onNavigate }) {
  const { can } = useSession();
  return (
    <Stack sx={{ height: '100%' }}>
      <Box sx={{ px: 2, pt: 2, pb: 1.5 }}>
        <Logo to="/app" size="sm" />
      </Box>
      <Box sx={{ px: 1.5, pb: 1 }}>
        <OrgSwitcher />
      </Box>
      <Box component="nav" sx={{ flex: 1, overflowY: 'auto', px: 1.5 }}>
        {NAV.map((section) => (
          <List
            key={section.group ?? 'main'}
            dense
            subheader={section.group && <ListSubheader disableSticky sx={{ bgcolor: 'transparent', lineHeight: '28px', fontSize: '0.75rem', px: 1, mt: 1 }}>{section.group}</ListSubheader>}
            sx={{ py: 0.5 }}
          >
            {section.items.filter((i) => !i.permission || can(i.permission)).map((item) => (
              <ListItemButton
                key={item.to}
                component={NavLink}
                to={item.to}
                end={item.end}
                onClick={onNavigate}
                sx={{
                  px: 1, py: 0.6, mb: 0.25, color: 'text.secondary',
                  '&.active': { bgcolor: 'action.selected', color: 'text.primary', '& .MuiListItemIcon-root': { color: 'text.primary' } },
                }}
              >
                <ListItemIcon sx={{ minWidth: 30, color: 'text.disabled', '& svg': { fontSize: 19 } }}>{item.icon}</ListItemIcon>
                <ListItemText primary={item.label} slotProps={{ primary: { fontSize: '0.875rem', fontWeight: 500 } }} />
              </ListItemButton>
            ))}
          </List>
        ))}
      </Box>
      <Divider />
      <Box sx={{ p: 1 }}>
        <UserMenu />
      </Box>
    </Stack>
  );
}

export default function AppLayout() {
  const theme = useTheme();
  const desktop = useMediaQuery(theme.breakpoints.up('md'));
  const [open, setOpen] = useState(false);
  const { mode, toggle } = useThemeMode();

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {desktop ? (
        <Drawer variant="permanent" sx={{ width: WIDTH, flexShrink: 0, '& .MuiDrawer-paper': { width: WIDTH, boxSizing: 'border-box' } }}>
          <SidebarContent />
        </Drawer>
      ) : (
        <>
          <AppBar position="fixed">
            <Toolbar variant="dense" sx={{ gap: 1 }}>
              <IconButton edge="start" onClick={() => setOpen(true)} aria-label="Open navigation"><MenuIcon /></IconButton>
              <Logo to="/app" size="sm" />
              <Box sx={{ flex: 1 }} />
              <Tooltip title={mode === 'dark' ? 'Light theme' : 'Dark theme'}>
                <IconButton onClick={toggle}>{mode === 'dark' ? <LightModeOutlinedIcon fontSize="small" /> : <DarkModeOutlinedIcon fontSize="small" />}</IconButton>
              </Tooltip>
            </Toolbar>
          </AppBar>
          <Drawer open={open} onClose={() => setOpen(false)} sx={{ '& .MuiDrawer-paper': { width: WIDTH } }}>
            <SidebarContent onNavigate={() => setOpen(false)} />
          </Drawer>
        </>
      )}
      <Box component="main" sx={{ flex: 1, minWidth: 0, pt: { xs: 9, md: 4 }, pb: 8, px: { xs: 2, sm: 3, md: 5 } }}>
        <Box sx={{ maxWidth: 1180, mx: 'auto' }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
