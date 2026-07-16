import { Chip } from '@mui/material';
import { formatStatus } from '../../utils/formatters';

const STATUS_STYLES = {
  open: { bgcolor: '#DEEBFF', color: '#0052CC' },
  in_progress: { bgcolor: '#EAE6FF', color: '#6554C0' },
  resolved: { bgcolor: '#E3FCEF', color: '#006644' },
  closed: { bgcolor: '#EBECF0', color: '#42526E' },
  cancelled: { bgcolor: '#FFEBE6', color: '#BF2600' },
};

const StatusBadge = ({ status, size = 'small' }) => {
  const style = STATUS_STYLES[status] || { bgcolor: '#EBECF0', color: '#42526E' };

  return (
    <Chip
      label={formatStatus(status)}
      size={size}
      sx={{
        ...style,
        fontWeight: 700,
        borderRadius: 1,
      }}
    />
  );
};

export default StatusBadge;
