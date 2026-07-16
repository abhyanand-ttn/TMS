import {
  List,
  ListItem,
  ListItemText,
  Paper,
  Typography,
  Divider,
  Avatar,
  Box,
  Skeleton,
} from '@mui/material';
import { formatDate } from '../../utils/formatters';
import EmptyState from '../common/EmptyState';

const CommentList = ({ comments = [], loading = false }) => {
  if (loading) {
    return (
      <StackSkeleton />
    );
  }

  if (!comments.length) {
    return (
      <EmptyState
        title="No comments yet"
        description="Be the first to leave a comment on this ticket."
      />
    );
  }

  return (
    <Paper variant="outlined">
      <List disablePadding>
        {comments.map((comment, index) => {
          const initials = (comment.createdBy?.name || 'U').slice(0, 2).toUpperCase();

          return (
            <div key={comment._id}>
              <ListItem alignItems="flex-start" sx={{ px: 2, py: 2, gap: 1.5 }}>
                <Avatar sx={{ width: 32, height: 32, fontSize: 12, bgcolor: 'primary.main', mt: 0.5 }}>
                  {initials}
                </Avatar>
                <ListItemText
                  primary={
                    <Box display="flex" justifyContent="space-between" gap={1} flexWrap="wrap">
                      <Typography variant="subtitle2" fontWeight={700}>
                        {comment.createdBy?.name || 'User'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {formatDate(comment.createdAt)}
                      </Typography>
                    </Box>
                  }
                  secondary={
                    <Typography
                      component="span"
                      variant="body2"
                      color="text.primary"
                      display="block"
                      mt={0.75}
                      whiteSpace="pre-wrap"
                    >
                      {comment.message}
                    </Typography>
                  }
                />
              </ListItem>
              {index < comments.length - 1 && <Divider />}
            </div>
          );
        })}
      </List>
    </Paper>
  );
};

const StackSkeleton = () => (
  <Box>
    {[1, 2].map((item) => (
      <Box key={item} display="flex" gap={1.5} mb={2}>
        <Skeleton variant="circular" width={32} height={32} />
        <Box flexGrow={1}>
          <Skeleton width="30%" />
          <Skeleton width="90%" />
        </Box>
      </Box>
    ))}
  </Box>
);

export default CommentList;
