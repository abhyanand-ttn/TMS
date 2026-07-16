import { useNavigate, useParams } from 'react-router-dom';
import { Paper } from '@mui/material';
import PageHeader from '../components/common/PageHeader';
import TicketForm from '../components/tickets/TicketForm';
import RequestState from '../components/common/RequestState';
import ErrorAlert from '../components/common/ErrorAlert';
import { useTicket, useUpdateTicket } from '../hooks/useTickets';

const EditTicketPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const { ticket, loading, error, retry } = useTicket(id);

  const { execute: saveTicket, loading: saving, error: saveError, clearError } = useUpdateTicket(
    () => navigate(`/tickets/${id}`)
  );

  const handleSubmit = (values) => saveTicket(id, values);

  return (
    <>
      <PageHeader
        title="Edit Ticket"
        subtitle={ticket?.title}
        onBack={() => navigate(`/tickets/${id}`)}
      />

      <RequestState loading={loading} error={error} onRetry={retry}>
        <ErrorAlert message={saveError?.message} onClose={clearError} retryable={false} />

        <Paper sx={{ p: { xs: 2, md: 3 }, maxWidth: 720 }}>
          {ticket && (
            <TicketForm
              initialValues={ticket}
              onSubmit={handleSubmit}
              submitLabel="Save Changes"
              loading={saving}
            />
          )}
        </Paper>
      </RequestState>
    </>
  );
};

export default EditTicketPage;
