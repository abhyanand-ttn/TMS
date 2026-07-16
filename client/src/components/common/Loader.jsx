import { Box, CircularProgress } from '@mui/material';

const Loader = ({ minHeight = 240 }) => (
  <Box
    display="flex"
    justifyContent="center"
    alignItems="center"
    minHeight={minHeight}
  >
    <CircularProgress />
  </Box>
);

export default Loader;
