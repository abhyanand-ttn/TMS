import { useNavigate } from 'react-router-dom';
import {
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  Stack,
  Box,
} from '@mui/material';
import StatusBadge from './StatusBadge';
import PriorityChip from './PriorityChip';
import { formatDate } from '../../utils/formatters';

const TicketCard = ({ ticket }) => {
  const navigate = useNavigate();

  return (
    <Card>
      <CardContent>
        <Stack spacing={1.5}>
          <Typography variant="h6" component="h3">
            {ticket.title}
          </Typography>
          <Box display="flex" gap={1} flexWrap="wrap">
            <StatusBadge status={ticket.status} />
            <PriorityChip priority={ticket.priority} />
          </Box>
          <Typography variant="body2" color="text.secondary">
            {formatDate(ticket.createdAt)}
          </Typography>
        </Stack>
      </CardContent>
      <CardActions sx={{ px: 2, pb: 2 }}>
        <Button size="small" onClick={() => navigate(`/tickets/${ticket._id}`)}>
          View
        </Button>
        <Button size="small" onClick={() => navigate(`/tickets/${ticket._id}/edit`)}>
          Edit
        </Button>
      </CardActions>
    </Card>
  );
};

export default TicketCard;
