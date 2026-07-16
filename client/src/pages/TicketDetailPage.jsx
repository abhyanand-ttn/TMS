import { useNavigate, useParams, useLocation } from 'react-router-dom';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Stack,
  Avatar,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import PageHeader from '../components/common/PageHeader';
import RequestState from '../components/common/RequestState';
import ErrorAlert from '../components/common/ErrorAlert';
import EmptyState from '../components/common/EmptyState';
import StatusBadge from '../components/tickets/StatusBadge';
import PriorityChip from '../components/tickets/PriorityChip';
import StatusActions from '../components/tickets/StatusActions';
import CommentForm from '../components/tickets/CommentForm';
import CommentList from '../components/tickets/CommentList';
import ActivityTimeline from '../components/tickets/ActivityTimeline';
import { formatDate, formatTicketId } from '../utils/formatters';
import { useAuth } from '../context/AuthContext';
import {
  useTicket,
  useUpdateTicketStatus,
  useAddComment,
  useTicketComments,
} from '../hooks/useTickets';

const DetailField = ({ label, value }) => (
  <Box>
    <Typography variant="caption" color="text.secondary" fontWeight={600} display="block">
      {label}
    </Typography>
    <Typography variant="body2" fontWeight={500} mt={0.25}>
      {value}
    </Typography>
  </Box>
);

const TicketDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAgent } = useAuth();
  const initialTicket = location.state?.ticket;

  const { ticket, loading, error, retry, setTicket } = useTicket(id, true, initialTicket);
  const {
    comments,
    loading: commentsLoading,
    setComments,
  } = useTicketComments(id, Boolean(ticket));

  const {
    execute: updateStatus,
    loading: statusLoading,
    error: statusError,
    clearError: clearStatusError,
  } = useUpdateTicketStatus((updated) => setTicket(updated));

  const {
    execute: postComment,
    loading: commentLoading,
    error: commentError,
    clearError: clearCommentError,
  } = useAddComment((comment) => setComments((prev) => [...(prev || []), comment]));

  const handleStatusChange = (status) => updateStatus(id, status);
  const handleAddComment = (message) => postComment(id, message);
  const isLoading = !ticket && !error;

  return (
    <>
      <PageHeader
        title={ticket ? `${formatTicketId(ticket._id)} · ${ticket.title}` : 'Ticket Details'}
        subtitle={ticket ? `Created ${formatDate(ticket.createdAt)}` : undefined}
        onBack={() => navigate('/tickets')}
        actionLabel={ticket ? 'Edit' : undefined}
        actionIcon={<EditIcon />}
        onAction={ticket ? () => navigate(`/tickets/${id}/edit`) : undefined}
      />

      <RequestState loading={isLoading} error={error} onRetry={retry}>
        {!ticket ? (
          <EmptyState
            title="Ticket not found"
            description="This ticket could not be loaded. It may have been removed or you may not have access."
            actionLabel="Back to Tickets"
            onAction={() => navigate('/tickets')}
          />
        ) : (
          <>
            <ErrorAlert message={statusError?.message} onClose={clearStatusError} retryable={false} />
            <ErrorAlert message={commentError?.message} onClose={clearCommentError} retryable={false} />

            <Grid container spacing={3}>
              <Grid item xs={12} lg={8}>
                <Paper sx={{ p: { xs: 2, md: 3 }, mb: 3 }}>
                  <Stack spacing={2.5}>
                    <Box display="flex" gap={1} flexWrap="wrap" alignItems="center">
                      <StatusBadge status={ticket.status} />
                      <PriorityChip priority={ticket.priority} />
                    </Box>

                    <Box>
                      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                        Description
                      </Typography>
                      <Typography variant="body1" color="text.primary" whiteSpace="pre-wrap">
                        {ticket.description}
                      </Typography>
                    </Box>
                  </Stack>
                </Paper>

                <Paper sx={{ p: { xs: 2, md: 3 }, mb: 3 }}>
                  <Typography variant="h6" gutterBottom>
                    Comments
                  </Typography>
                  <CommentList comments={comments} loading={commentsLoading} />
                  <Box mt={3}>
                    <CommentForm onSubmit={handleAddComment} loading={commentLoading} />
                  </Box>
                </Paper>

                <ActivityTimeline ticket={ticket} comments={comments} />
              </Grid>

              <Grid item xs={12} lg={4}>
                <Stack spacing={2}>
                  <Paper variant="outlined" sx={{ p: 2.5 }}>
                    <Typography variant="subtitle1" gutterBottom>
                      Details
                    </Typography>
                    <Stack spacing={2} mt={1}>
                      <DetailField label="Reporter" value={ticket.createdBy?.name || '—'} />
                      <DetailField
                        label="Assignee"
                        value={ticket.assignedTo?.name || 'Unassigned'}
                      />
                      <DetailField label="Created" value={formatDate(ticket.createdAt)} />
                      <DetailField label="Updated" value={formatDate(ticket.updatedAt)} />
                    </Stack>
                  </Paper>

                  {isAgent && (
                    <Paper variant="outlined" sx={{ p: 2.5 }}>
                      <StatusActions
                        currentStatus={ticket.status}
                        onStatusChange={handleStatusChange}
                        loading={statusLoading}
                      />
                    </Paper>
                  )}

                  <Paper variant="outlined" sx={{ p: 2.5 }}>
                    <Typography variant="subtitle1" gutterBottom>
                      Reporter
                    </Typography>
                    <Box display="flex" alignItems="center" gap={1.5} mt={1}>
                      <Avatar sx={{ width: 36, height: 36, bgcolor: 'primary.main', fontSize: 14 }}>
                        {(ticket.createdBy?.name || 'U').slice(0, 2).toUpperCase()}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" fontWeight={600}>
                          {ticket.createdBy?.name || '—'}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {ticket.createdBy?.role || 'customer'}
                        </Typography>
                      </Box>
                    </Box>
                  </Paper>
                </Stack>
              </Grid>
            </Grid>
          </>
        )}
      </RequestState>
    </>
  );
};

export default TicketDetailPage;
