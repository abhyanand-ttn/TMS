import { useNavigate, useLocation } from 'react-router-dom';
import { Alert, Button, Paper, Typography } from '@mui/material';
import PageHeader from '../components/common/PageHeader';
import TicketForm from '../components/tickets/TicketForm';
import ErrorAlert from '../components/common/ErrorAlert';
import Loader from '../components/common/Loader';
import { useCreateTicket } from '../hooks/useTickets';
import { useAuth } from '../context/AuthContext';

const CreateTicketPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, isAuthReady, openUserDialog } = useAuth();

  const { execute: createTicket, loading, error, clearError } = useCreateTicket((ticket) => {
    if (!ticket?._id) {
      navigate('/tickets', { replace: true });
      return;
    }

    navigate(`/tickets/${ticket._id}`, {
      state: { ticket, from: location.pathname },
    });
  });

  const handleSubmit = async (formData) => {
    clearError();

    if (!isAuthenticated) {
      openUserDialog();
      return;
    }

    await createTicket(formData);
  };

  if (!isAuthReady && !user) {
    return <Loader minHeight={240} />;
  }

  return (
    <>
      <PageHeader
        title="Create Ticket"
        subtitle="Submit a new support request to the team"
        onBack={() => navigate('/tickets')}
      />

      {!isAuthenticated && (
        <Alert
          severity="warning"
          sx={{ mb: 2 }}
          action={
            <Button color="inherit" size="small" onClick={openUserDialog}>
              Set User
            </Button>
          }
        >
          You must connect a user before creating tickets.
        </Alert>
      )}

      {isAuthenticated && user && (
        <Alert severity="info" sx={{ mb: 2 }}>
          Creating as <strong>{user.name}</strong> ({user.role})
        </Alert>
      )}

      <ErrorAlert message={error?.message} onClose={clearError} retryable={false} />

      <Paper sx={{ p: { xs: 2, md: 3 }, maxWidth: 760, border: '1px solid', borderColor: 'divider' }}>
        <Typography variant="h6" gutterBottom>
          Ticket Information
        </Typography>
        <Typography variant="body2" color="text.secondary" mb={3}>
          Title needs at least 3 characters. Description needs at least 10 characters.
        </Typography>

        <TicketForm
          onSubmit={handleSubmit}
          submitLabel={loading ? 'Creating...' : 'Create Ticket'}
          loading={loading}
          disabled={!isAuthenticated}
        />
      </Paper>
    </>
  );
};

export default CreateTicketPage;
