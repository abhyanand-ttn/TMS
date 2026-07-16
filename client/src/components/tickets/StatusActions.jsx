import { useState } from 'react';
import { Box, Button, Stack, Typography } from '@mui/material';
import { getAllowedTransitions } from '../../utils/constants';
import { formatStatus } from '../../utils/formatters';
import ConfirmDialog from '../common/ConfirmDialog';

const StatusActions = ({ currentStatus, onStatusChange, loading = false }) => {
  const [pendingStatus, setPendingStatus] = useState(null);
  const allowedTransitions = getAllowedTransitions(currentStatus);

  if (!allowedTransitions.length) {
    return (
      <Typography variant="body2" color="text.secondary">
        No status transitions available.
      </Typography>
    );
  }

  return (
    <>
      <Box>
        <Typography variant="subtitle2" gutterBottom>
          Update Status
        </Typography>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          {allowedTransitions.map((status) => (
            <Button
              key={status}
              variant="outlined"
              size="small"
              disabled={loading}
              onClick={() => setPendingStatus(status)}
            >
              Mark as {formatStatus(status)}
            </Button>
          ))}
        </Stack>
      </Box>

      <ConfirmDialog
        open={Boolean(pendingStatus)}
        title="Update ticket status"
        message={`Change status to "${formatStatus(pendingStatus)}"?`}
        confirmLabel="Update"
        onCancel={() => setPendingStatus(null)}
        onConfirm={async () => {
          await onStatusChange(pendingStatus);
          setPendingStatus(null);
        }}
        loading={loading}
      />
    </>
  );
};

export default StatusActions;
