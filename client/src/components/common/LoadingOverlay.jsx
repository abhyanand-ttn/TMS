import { Box, CircularProgress } from '@mui/material';

const LoadingOverlay = ({ loading, children, minHeight = 200 }) => (
  <Box position="relative" minHeight={loading ? minHeight : undefined}>
    {children}
    {loading && (
      <Box
        position="absolute"
        top={0}
        left={0}
        right={0}
        bottom={0}
        display="flex"
        alignItems="center"
        justifyContent="center"
        bgcolor="rgba(255, 255, 255, 0.7)"
        zIndex={1}
        borderRadius={1}
      >
        <CircularProgress size={36} />
      </Box>
    )}
  </Box>
);

export default LoadingOverlay;
