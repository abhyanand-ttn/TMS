import { useLocation, useNavigate } from 'react-router-dom';
import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Box,
  Typography,
  Divider,
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import ConfirmationNumberIcon from '@mui/icons-material/ConfirmationNumber';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import SettingsIcon from '@mui/icons-material/Settings';

const DRAWER_WIDTH = 240;

const navItems = [
  { label: 'Dashboard', path: '/', icon: <DashboardIcon fontSize="small" /> },
  { label: 'Tickets', path: '/tickets', icon: <ConfirmationNumberIcon fontSize="small" /> },
  { label: 'Create Ticket', path: '/tickets/new', icon: <AddCircleOutlineIcon fontSize="small" /> },
];

const SidebarContent = ({ onNavigate }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    if (path === '/tickets') {
      return location.pathname === '/tickets' || (
        location.pathname.startsWith('/tickets/')
        && !location.pathname.startsWith('/tickets/new')
      );
    }
    return location.pathname === path;
  };

  const handleClick = (path) => {
    navigate(path);
    onNavigate?.();
  };

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Toolbar sx={{ minHeight: { xs: 56, sm: 64 } }} />
      <Box sx={{ px: 2, pb: 1 }}>
        <Typography variant="overline" color="text.secondary" fontWeight={700}>
          Navigation
        </Typography>
      </Box>
      <List sx={{ px: 1.5, flexGrow: 1 }}>
        {navItems.map((item) => (
          <ListItemButton
            key={item.path}
            selected={isActive(item.path)}
            onClick={() => handleClick(item.path)}
            sx={{
              borderRadius: 1.5,
              mb: 0.5,
              py: 1,
              '&.Mui-selected': {
                bgcolor: '#DEEBFF',
                color: 'primary.main',
                '& .MuiListItemIcon-root': { color: 'primary.main' },
                '&:hover': { bgcolor: '#B3D4FF' },
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: 36 }}>{item.icon}</ListItemIcon>
            <ListItemText
              primary={item.label}
              primaryTypographyProps={{ fontSize: 14, fontWeight: 600 }}
            />
          </ListItemButton>
        ))}
      </List>
      <Divider />
      <List sx={{ px: 1.5, py: 1 }}>
        <ListItemButton
          selected={location.pathname === '/settings'}
          onClick={() => handleClick('/settings')}
          sx={{
            borderRadius: 1.5,
            py: 1,
            '&.Mui-selected': {
              bgcolor: '#DEEBFF',
              color: 'primary.main',
              '& .MuiListItemIcon-root': { color: 'primary.main' },
            },
          }}
        >
          <ListItemIcon sx={{ minWidth: 36 }}>
            <SettingsIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText
            primary="Settings"
            primaryTypographyProps={{ fontSize: 14, fontWeight: 600 }}
          />
        </ListItemButton>
      </List>
    </Box>
  );
};

const Sidebar = ({ mobileOpen, onMobileClose }) => (
  <>
    <Drawer
      variant="temporary"
      open={mobileOpen}
      onClose={onMobileClose}
      ModalProps={{ keepMounted: true }}
      sx={{
        display: { xs: 'block', md: 'none' },
        '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' },
      }}
    >
      <SidebarContent onNavigate={onMobileClose} />
    </Drawer>

    <Drawer
      variant="permanent"
      sx={{
        display: { xs: 'none', md: 'block' },
        width: DRAWER_WIDTH,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: DRAWER_WIDTH,
          boxSizing: 'border-box',
        },
      }}
      open
    >
      <SidebarContent />
    </Drawer>
  </>
);

export { DRAWER_WIDTH };
export default Sidebar;
