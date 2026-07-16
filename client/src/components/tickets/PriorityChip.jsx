import { Chip } from '@mui/material';
import { formatPriority } from '../../utils/formatters';

const PRIORITY_STYLES = {
  low: { bgcolor: '#EBECF0', color: '#42526E', borderColor: '#DFE1E6' },
  medium: { bgcolor: '#DEEBFF', color: '#0052CC', borderColor: '#B3D4FF' },
  high: { bgcolor: '#FFF0B3', color: '#974F0C', borderColor: '#FFE380' },
  urgent: { bgcolor: '#FFEBE6', color: '#BF2600', borderColor: '#FFBDAD' },
};

const PriorityChip = ({ priority, size = 'small' }) => {
  const style = PRIORITY_STYLES[priority] || PRIORITY_STYLES.medium;

  return (
    <Chip
      label={formatPriority(priority)}
      size={size}
      variant="outlined"
      sx={{
        ...style,
        fontWeight: 700,
        borderRadius: 1,
      }}
    />
  );
};

export default PriorityChip;
