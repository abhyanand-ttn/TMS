import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Alert,
  CircularProgress,
  InputAdornment,
  Avatar,
  Chip,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import SearchIcon from '@mui/icons-material/Search';
import ConfirmationNumberIcon from '@mui/icons-material/ConfirmationNumber';
import LogoutIcon from '@mui/icons-material/Logout';
import { useAuth } from '../../context/AuthContext';
import { USER_ROLES } from '../../utils/constants';
import { userService } from '../../services';
import { DRAWER_WIDTH } from './Sidebar';

const Navbar = ({ onMenuClick }) => {
  const navigate = useNavigate();
  const { user, login, logout, userDialogOpen, setUserDialogOpen } = useAuth();
  const [search, setSearch] = useState('');
  const [devUsers, setDevUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [form, setForm] = useState({
    id: user?.id || '',
    name: user?.name || '',
    role: user?.role || 'customer',
  });

  useEffect(() => {
    if (!userDialogOpen) return;

    setForm({
      id: user?.id || '',
      name: user?.name || '',
      role: user?.role || 'customer',
    });

    const fetchUsers = async () => {
      setLoadingUsers(true);
      try {
        const users = await userService.getDevUsers();
        setDevUsers(users);
      } catch {
        setDevUsers([]);
      } finally {
        setLoadingUsers(false);
      }
    };

    fetchUsers();
  }, [userDialogOpen, user]);

  const handleSelectUser = (userId) => {
    const selected = devUsers.find((item) => item._id === userId);
    if (!selected) return;

    setForm({
      id: selected._id,
      name: selected.name,
      role: selected.role,
    });
  };

  const handleLogin = () => {
    const selected = devUsers.find((item) => item._id === form.id.trim());

    login({
      id: form.id.trim(),
      name: selected?.name || form.name.trim() || 'User',
      role: selected?.role || form.role,
    });
  };

  const handleSearch = (event) => {
    event.preventDefault();
    const query = search.trim();
    navigate(query ? `/tickets?search=${encodeURIComponent(query)}` : '/tickets');
  };

  const initials = user?.name
    ? user.name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()
    : '?';

  return (
    <>
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          width: { xs: '100%', md: `calc(100% - ${DRAWER_WIDTH}px)` },
          ml: { md: `${DRAWER_WIDTH}px` },
          borderBottom: '1px solid',
          borderColor: 'divider',
          zIndex: (theme) => theme.zIndex.modal + 1,
        }}
      >
        <Toolbar sx={{ gap: 2, minHeight: { xs: 56, sm: 64 } }}>
          <IconButton
            edge="start"
            color="inherit"
            onClick={onMenuClick}
            aria-label="Open navigation menu"
            sx={{ display: { md: 'none' }, mr: 0.5 }}
          >
            <MenuIcon />
          </IconButton>

          <Box
            display="flex"
            alignItems="center"
            gap={1}
            sx={{ cursor: 'pointer', flexShrink: 0 }}
            onClick={() => navigate('/')}
          >
            <Box
              sx={{
                width: 32,
                height: 32,
                borderRadius: 1.5,
                bgcolor: 'primary.main',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
              }}
            >
              <ConfirmationNumberIcon sx={{ fontSize: 18 }} />
            </Box>
            <Typography
              variant="h6"
              sx={{ fontWeight: 700, display: { xs: 'none', sm: 'block' } }}
            >
              TicketFlow
            </Typography>
          </Box>

          <Box
            component="form"
            onSubmit={handleSearch}
            sx={{ flexGrow: 1, maxWidth: 520, display: { xs: 'none', sm: 'block' } }}
          >
            <TextField
              fullWidth
              size="small"
              placeholder="Search tickets..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" color="action" />
                  </InputAdornment>
                ),
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  bgcolor: '#F4F5F7',
                  '& fieldset': { borderColor: '#DFE1E6' },
                },
              }}
            />
          </Box>

          <Box sx={{ flexGrow: { xs: 1, sm: 0 } }} />

          {user ? (
            <Box display="flex" alignItems="center" gap={1}>
              <Chip
                label={user.role}
                size="small"
                sx={{
                  display: { xs: 'none', sm: 'flex' },
                  bgcolor: '#DEEBFF',
                  color: 'primary.main',
                  fontWeight: 600,
                }}
              />
              <Box display="flex" alignItems="center" gap={1}>
                <Avatar
                  sx={{
                    width: 32,
                    height: 32,
                    bgcolor: 'primary.main',
                    fontSize: 14,
                    fontWeight: 700,
                  }}
                >
                  {initials}
                </Avatar>
                <Typography
                  variant="body2"
                  fontWeight={600}
                  sx={{ display: { xs: 'none', md: 'block' } }}
                >
                  {user.name}
                </Typography>
              </Box>
              <IconButton color="inherit" onClick={logout} aria-label="Logout" size="small">
                <LogoutIcon fontSize="small" />
              </IconButton>
            </Box>
          ) : (
            <Button variant="contained" onClick={() => setUserDialogOpen(true)}>
              Set User
            </Button>
          )}
        </Toolbar>
      </AppBar>

      <Dialog open={userDialogOpen} onClose={() => setUserDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Connect API User</DialogTitle>
        <DialogContent>
          <Box display="flex" flexDirection="column" gap={2} mt={1}>
            {!user && (
              <Alert severity="info">
                Select a demo user to connect the app to the API.
              </Alert>
            )}

            {loadingUsers ? (
              <Box display="flex" justifyContent="center" py={2}>
                <CircularProgress size={24} />
              </Box>
            ) : devUsers.length > 0 ? (
              <TextField
                label="Demo User"
                select
                value={form.id}
                onChange={(event) => handleSelectUser(event.target.value)}
                fullWidth
              >
                {devUsers.map((devUser) => (
                  <MenuItem key={devUser._id} value={devUser._id}>
                    {devUser.name} ({devUser.role})
                  </MenuItem>
                ))}
              </TextField>
            ) : null}

            <TextField
              label="User ID"
              value={form.id}
              onChange={(event) => setForm({ ...form, id: event.target.value })}
              placeholder="MongoDB user _id"
              fullWidth
              required
            />
            <TextField
              label="Display Name"
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              fullWidth
            />
            <TextField
              label="Role"
              select
              value={form.role}
              onChange={(event) => setForm({ ...form, role: event.target.value })}
              fullWidth
            >
              {USER_ROLES.map((role) => (
                <MenuItem key={role} value={role}>
                  {role}
                </MenuItem>
              ))}
            </TextField>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setUserDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleLogin} disabled={!form.id.trim()}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default Navbar;
