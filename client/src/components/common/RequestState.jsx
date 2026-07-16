import Loader from './Loader';
import ErrorAlert from './ErrorAlert';

const RequestState = ({
  loading,
  error,
  onRetry,
  children,
  minHeight = 240,
  authMessage,
}) => {
  if (loading) {
    return <Loader minHeight={minHeight} />;
  }

  if (error) {
    const message = error.message || authMessage;

    return (
      <ErrorAlert
        message={message}
        onRetry={onRetry}
        retryable={error.isRetryable !== false}
      />
    );
  }

  return children;
};

export default RequestState;
