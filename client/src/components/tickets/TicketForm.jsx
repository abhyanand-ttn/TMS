import { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import {
  Box,
  TextField,
  MenuItem,
  Button,
  Stack,
  CircularProgress,
} from '@mui/material';
import { TICKET_PRIORITIES } from '../../utils/constants';
import { formatPriority } from '../../utils/formatters';

const defaultValues = {
  title: '',
  description: '',
  priority: 'medium',
};

const TicketForm = ({
  initialValues,
  onSubmit,
  submitLabel = 'Save',
  loading = false,
  disabled = false,
}) => {
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm({ defaultValues });

  useEffect(() => {
    if (initialValues) {
      reset({
        title: initialValues.title || '',
        description: initialValues.description || '',
        priority: initialValues.priority || 'medium',
      });
    }
  }, [initialValues, reset]);

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <Stack spacing={2.5}>
        <TextField
          label="Title"
          fullWidth
          placeholder="Brief summary of the issue"
          {...register('title', {
            required: 'Title is required',
            minLength: { value: 3, message: 'Minimum 3 characters' },
            maxLength: { value: 200, message: 'Maximum 200 characters' },
          })}
          error={Boolean(errors.title)}
          helperText={errors.title?.message}
        />

        <TextField
          label="Description"
          fullWidth
          multiline
          minRows={5}
          placeholder="Describe the issue in detail..."
          {...register('description', {
            required: 'Description is required',
            minLength: { value: 10, message: 'Minimum 10 characters' },
            maxLength: { value: 5000, message: 'Maximum 5000 characters' },
          })}
          error={Boolean(errors.description)}
          helperText={errors.description?.message}
        />

        <Controller
          name="priority"
          control={control}
          rules={{ required: 'Priority is required' }}
          render={({ field }) => (
            <TextField
              {...field}
              value={field.value || 'medium'}
              label="Priority"
              select
              fullWidth
              error={Boolean(errors.priority)}
              helperText={errors.priority?.message}
            >
              {TICKET_PRIORITIES.map((priority) => (
                <MenuItem key={priority} value={priority}>
                  {formatPriority(priority)}
                </MenuItem>
              ))}
            </TextField>
          )}
        />

        <Box display="flex" justifyContent="flex-end" pt={1}>
          <Button
            type="submit"
            variant="contained"
            disabled={loading || disabled}
            startIcon={loading ? <CircularProgress size={16} color="inherit" /> : null}
            sx={{ minWidth: 140 }}
          >
            {submitLabel}
          </Button>
        </Box>
      </Stack>
    </Box>
  );
};

export default TicketForm;
