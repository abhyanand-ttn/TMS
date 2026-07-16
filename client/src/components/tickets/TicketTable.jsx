import { useNavigate } from 'react-router-dom';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Tooltip,
  Typography,
  Box,
  Avatar,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import StatusBadge from './StatusBadge';
import PriorityChip from './PriorityChip';
import { formatDate, formatTicketId } from '../../utils/formatters';

const AssigneeCell = ({ user }) => {
  if (!user?.name) {
    return (
      <Typography variant="body2" color="text.secondary">
        Unassigned
      </Typography>
    );
  }

  const initials = user.name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase();

  return (
    <Box display="flex" alignItems="center" gap={1}>
      <Avatar sx={{ width: 24, height: 24, fontSize: 11, bgcolor: 'primary.main' }}>
        {initials}
      </Avatar>
      <Typography variant="body2" noWrap>
        {user.name}
      </Typography>
    </Box>
  );
};

const TicketTable = ({ tickets, compact = false }) => {
  const navigate = useNavigate();

  return (
    <TableContainer>
      <Table size={compact ? 'small' : 'medium'}>
        <TableHead>
          <TableRow>
            <TableCell sx={{ fontWeight: 700, color: 'text.secondary', width: 90 }}>
              ID
            </TableCell>
            <TableCell sx={{ fontWeight: 700, color: 'text.secondary' }}>Title</TableCell>
            <TableCell sx={{ fontWeight: 700, color: 'text.secondary' }}>Priority</TableCell>
            <TableCell sx={{ fontWeight: 700, color: 'text.secondary' }}>Status</TableCell>
            <TableCell
              sx={{
                fontWeight: 700,
                color: 'text.secondary',
                display: { xs: 'none', lg: 'table-cell' },
              }}
            >
              Assignee
            </TableCell>
            <TableCell
              sx={{
                fontWeight: 700,
                color: 'text.secondary',
                display: { xs: 'none', md: 'table-cell' },
              }}
            >
              Created
            </TableCell>
            <TableCell align="right" sx={{ fontWeight: 700, color: 'text.secondary' }}>
              Actions
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {tickets.map((ticket) => (
            <TableRow
              key={ticket._id}
              hover
              sx={{ cursor: 'pointer' }}
              onClick={() => navigate(`/tickets/${ticket._id}`)}
            >
              <TableCell>
                <Typography variant="body2" fontWeight={700} color="primary.main">
                  {formatTicketId(ticket._id)}
                </Typography>
              </TableCell>
              <TableCell>
                <Typography variant="body2" fontWeight={600} noWrap sx={{ maxWidth: 280 }}>
                  {ticket.title}
                </Typography>
              </TableCell>
              <TableCell onClick={(event) => event.stopPropagation()}>
                <PriorityChip priority={ticket.priority} />
              </TableCell>
              <TableCell onClick={(event) => event.stopPropagation()}>
                <StatusBadge status={ticket.status} />
              </TableCell>
              <TableCell
                sx={{ display: { xs: 'none', lg: 'table-cell' } }}
                onClick={(event) => event.stopPropagation()}
              >
                <AssigneeCell user={ticket.assignedTo || ticket.createdBy} />
              </TableCell>
              <TableCell
                sx={{ display: { xs: 'none', md: 'table-cell' } }}
                onClick={(event) => event.stopPropagation()}
              >
                <Typography variant="body2" color="text.secondary">
                  {formatDate(ticket.createdAt)}
                </Typography>
              </TableCell>
              <TableCell align="right" onClick={(event) => event.stopPropagation()}>
                <Tooltip title="View details">
                  <IconButton
                    size="small"
                    onClick={() => navigate(`/tickets/${ticket._id}`)}
                  >
                    <VisibilityIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Edit ticket">
                  <IconButton
                    size="small"
                    onClick={() => navigate(`/tickets/${ticket._id}/edit`)}
                  >
                    <EditIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default TicketTable;
