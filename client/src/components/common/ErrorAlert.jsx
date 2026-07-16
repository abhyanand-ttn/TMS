import { Alert, Button } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';

const ErrorAlert = ({ message, onClose, onRetry, retryable = true }) => {
  if (!message) return null;

  return (
    <Alert
      severity="error"
      onClose={onClose}
      sx={{ mb: 2 }}
      action={
        onRetry && retryable ? (
          <Button color="inherit" size="small" startIcon={<RefreshIcon />} onClick={onRetry}>
            Retry
          </Button>
        ) : undefined
      }
    >
      {message}
    </Alert>
  );
};

export default ErrorAlert;
