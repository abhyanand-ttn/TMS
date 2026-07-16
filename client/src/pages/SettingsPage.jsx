import {
  Paper,
  Typography,
  Box,
  Button,
  Avatar,
  Divider,
  Chip,
  Stack,
} from '@mui/material';
import SettingsIcon from '@mui/icons-material/Settings';
import PageHeader from '../components/common/PageHeader';
import { useAuth } from '../context/AuthContext';

const SettingsPage = () => {
  const { user, openUserDialog, logout } = useAuth();

  return (
    <>
      <PageHeader
        title="Settings"
        subtitle="Manage your workspace preferences"
      />

      <Paper sx={{ p: { xs: 2, md: 3 }, maxWidth: 640, border: '1px solid', borderColor: 'divider' }}>
        <Box display="flex" alignItems="center" gap={1.5} mb={3}>
          <SettingsIcon color="primary" />
          <Typography variant="h6">Account</Typography>
        </Box>

        {user ? (
          <Stack spacing={2}>
            <Box display="flex" alignItems="center" gap={2}>
              <Avatar sx={{ width: 48, height: 48, bgcolor: 'primary.main' }}>
                {user.name.slice(0, 2).toUpperCase()}
              </Avatar>
              <Box>
                <Typography variant="subtitle1" fontWeight={700}>
                  {user.name}
                </Typography>
                <Chip
                  label={user.role}
                  size="small"
                  sx={{ mt: 0.5, bgcolor: '#DEEBFF', color: 'primary.main', fontWeight: 600 }}
                />
              </Box>
            </Box>

            <Divider />

            <Typography variant="body2" color="text.secondary">
              User ID: {user.id}
            </Typography>

            <Box display="flex" gap={1} flexWrap="wrap">
              <Button variant="contained" onClick={openUserDialog}>
                Switch User
              </Button>
              <Button variant="outlined" color="inherit" onClick={logout}>
                Disconnect
              </Button>
            </Box>
          </Stack>
        ) : (
          <Box>
            <Typography color="text.secondary" mb={2}>
              No user connected. Connect a demo user to use the application.
            </Typography>
            <Button variant="contained" onClick={openUserDialog}>
              Set User
            </Button>
          </Box>
        )}
      </Paper>
    </>
  );
};

export default SettingsPage;
