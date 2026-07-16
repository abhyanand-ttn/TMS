import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Grid, Paper, Typography, Box, Button } from '@mui/material';
import ConfirmationNumberIcon from '@mui/icons-material/ConfirmationNumber';
import PendingActionsIcon from '@mui/icons-material/PendingActions';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import AddIcon from '@mui/icons-material/Add';
import PageHeader from '../components/common/PageHeader';
import RequestState from '../components/common/RequestState';
import StatCard from '../components/common/StatCard';
import TicketTable from '../components/tickets/TicketTable';
import { useDashboardTickets } from '../hooks/useTickets';
import { useAuth } from '../context/AuthContext';
import { TICKET_STATUSES } from '../utils/constants';

const statConfig = [
  { key: 'total', label: 'Total Tickets', icon: ConfirmationNumberIcon, color: '#0052CC', bgColor: '#DEEBFF' },
  { key: 'open', label: 'Open', icon: PendingActionsIcon, color: '#0065FF', bgColor: '#DEEBFF' },
  { key: 'in_progress', label: 'In Progress', icon: PendingActionsIcon, color: '#6554C0', bgColor: '#EAE6FF' },
  { key: 'resolved', label: 'Resolved', icon: CheckCircleOutlineIcon, color: '#36B37E', bgColor: '#E3FCEF' },
  { key: 'closed', label: 'Closed', icon: CheckCircleOutlineIcon, color: '#5E6C84', bgColor: '#EBECF0' },
  { key: 'cancelled', label: 'Cancelled', icon: CancelOutlinedIcon, color: '#FF5630', bgColor: '#FFEBE6' },
];

const DashboardPage = () => {
  const navigate = useNavigate();
  const { user, isAuthReady, isAuthenticated } = useAuth();
  const { tickets, isInitialLoading, error, retry } = useDashboardTickets();
  const showLoading = (!isAuthReady && !user) || (isAuthenticated && isInitialLoading);

  const stats = useMemo(() => {
    const counts = TICKET_STATUSES.reduce((acc, status) => {
      acc[status] = 0;
      return acc;
    }, { total: 0 });

    tickets.forEach((ticket) => {
      counts.total += 1;
      if (counts[ticket.status] !== undefined) {
        counts[ticket.status] += 1;
      }
    });

    return counts;
  }, [tickets]);

  const recentTickets = useMemo(
    () => [...tickets].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5),
    [tickets]
  );

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Track ticket volume and recent activity"
        actionLabel="Create Ticket"
        actionIcon={<AddIcon />}
        onAction={() => navigate('/tickets/new')}
      />

      <RequestState loading={showLoading} error={error} onRetry={retry}>
        <Grid container spacing={2} mb={3}>
          {statConfig.map(({ key, label, icon, color, bgColor }) => (
            <Grid item xs={12} sm={6} lg={4} key={key}>
              <StatCard
                label={label}
                value={stats[key] ?? 0}
                icon={icon}
                color={color}
                bgColor={bgColor}
              />
            </Grid>
          ))}
        </Grid>

        <Paper sx={{ p: { xs: 2, md: 3 } }}>
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            mb={2}
            flexWrap="wrap"
            gap={1}
          >
            <Typography variant="h6">Recent Tickets</Typography>
            <Button size="small" onClick={() => navigate('/tickets')}>
              View all
            </Button>
          </Box>

          {recentTickets.length === 0 ? (
            <Box textAlign="center" py={4}>
              <Typography color="text.secondary" mb={2}>
                No tickets yet. Create your first support ticket.
              </Typography>
              <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/tickets/new')}>
                Create Ticket
              </Button>
            </Box>
          ) : (
            <TicketTable tickets={recentTickets} compact />
          )}
        </Paper>
      </RequestState>
    </>
  );
};

export default DashboardPage;
