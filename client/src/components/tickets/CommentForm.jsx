import { useForm } from 'react-hook-form';
import { Box, TextField, Button, Stack } from '@mui/material';

const CommentForm = ({ onSubmit, loading = false }) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ defaultValues: { message: '' } });

  const submitHandler = async (values) => {
    await onSubmit(values.message);
    reset();
  };

  return (
    <Box component="form" onSubmit={handleSubmit(submitHandler)} noValidate>
      <Stack spacing={2}>
        <TextField
          label="Add a comment"
          placeholder="Write your message..."
          fullWidth
          multiline
          minRows={3}
          {...register('message', {
            required: 'Message is required',
            minLength: { value: 1, message: 'Message cannot be empty' },
            maxLength: { value: 2000, message: 'Maximum 2000 characters' },
          })}
          error={Boolean(errors.message)}
          helperText={errors.message?.message}
        />
        <Box display="flex" justifyContent="flex-end">
          <Button type="submit" variant="contained" disabled={loading}>
            Post Comment
          </Button>
        </Box>
      </Stack>
    </Box>
  );
};

export default CommentForm;
