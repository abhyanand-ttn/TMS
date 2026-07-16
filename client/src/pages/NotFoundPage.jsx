import { Box, Typography, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';

const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <Box textAlign="center" py={8}>
      <PageHeader title="Page Not Found" subtitle="The page you requested does not exist." />
      <Button variant="contained" onClick={() => navigate('/')}>
        Go to Dashboard
      </Button>
      <Typography variant="h1" sx={{ fontSize: 96, color: 'text.disabled', mt: 2 }}>
        404
      </Typography>
    </Box>
  );
};

export default NotFoundPage;
