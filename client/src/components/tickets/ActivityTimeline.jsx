import {
  Box,
  Typography,
  Paper,
  Stack,
} from '@mui/material';
import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import { formatDate } from '../../utils/formatters';

const TimelineItem = ({ title, subtitle, isLast }) => (
  <Box display="flex" gap={2}>
    <Box display="flex" flexDirection="column" alignItems="center" pt={0.5}>
      <FiberManualRecordIcon sx={{ fontSize: 12, color: 'primary.main' }} />
      {!isLast && (
        <Box
          sx={{
            width: 2,
            flexGrow: 1,
            bgcolor: 'divider',
            minHeight: 32,
            mt: 0.5,
          }}
        />
      )}
    </Box>
    <Box pb={isLast ? 0 : 2.5} flexGrow={1}>
      <Typography variant="body2" fontWeight={600} color="text.primary">
        {title}
      </Typography>
      {subtitle && (
        <Typography variant="caption" color="text.secondary" display="block" mt={0.25}>
          {subtitle}
        </Typography>
      )}
    </Box>
  </Box>
);

const ActivityTimeline = ({ ticket, comments = [] }) => {
  const events = [
    {
      id: 'created',
      title: `Ticket created by ${ticket.createdBy?.name || 'User'}`,
      subtitle: formatDate(ticket.createdAt),
      date: new Date(ticket.createdAt),
    },
    ...comments.map((comment) => ({
      id: comment._id,
      title: `${comment.createdBy?.name || 'User'} commented`,
      subtitle: formatDate(comment.createdAt),
      date: new Date(comment.createdAt),
    })),
  ];

  if (ticket.updatedAt && ticket.updatedAt !== ticket.createdAt) {
    events.push({
      id: 'updated',
      title: 'Ticket updated',
      subtitle: formatDate(ticket.updatedAt),
      date: new Date(ticket.updatedAt),
    });
  }

  events.sort((a, b) => a.date - b.date);

  return (
    <Paper variant="outlined" sx={{ p: 2.5 }}>
      <Typography variant="subtitle1" gutterBottom>
        Activity
      </Typography>
      <Stack mt={1}>
        {events.map((event, index) => (
          <TimelineItem
            key={event.id}
            title={event.title}
            subtitle={event.subtitle}
            isLast={index === events.length - 1}
          />
        ))}
        {events.length === 0 && (
          <Typography variant="body2" color="text.secondary">
            No activity yet.
          </Typography>
        )}
      </Stack>
    </Paper>
  );
};

export default ActivityTimeline;
