import {
  Box,
  TextField,
  MenuItem,
  Button,
  Stack,
  InputAdornment,
  Chip,
  CircularProgress,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { TICKET_STATUSES } from '../../utils/constants';
import { formatStatus } from '../../utils/formatters';

const TicketFilters = ({
  search,
  status,
  onSearchChange,
  onStatusChange,
  onClear,
  loading = false,
  searchPending = false,
  activeFilterCount = 0,
}) => {
  const showSearchLoading = searchPending || loading;

  return (
    <Stack spacing={2}>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
        <TextField
          label="Keyword search"
          placeholder="Search by title or description"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          fullWidth
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
            endAdornment: showSearchLoading ? (
              <InputAdornment position="end">
                <CircularProgress size={18} />
              </InputAdornment>
            ) : undefined,
          }}
          helperText={
            searchPending
              ? 'Searching...'
              : 'Results are filtered on the server as you type'
          }
        />

        <TextField
          label="Status"
          select
          value={status}
          onChange={(event) => onStatusChange(event.target.value)}
          sx={{ minWidth: { md: 200 } }}
          fullWidth
          disabled={loading}
        >
          <MenuItem value="">All statuses</MenuItem>
          {TICKET_STATUSES.map((ticketStatus) => (
            <MenuItem key={ticketStatus} value={ticketStatus}>
              {formatStatus(ticketStatus)}
            </MenuItem>
          ))}
        </TextField>

        <Box display="flex" gap={1} alignItems="flex-start">
          <Button
            variant="outlined"
            onClick={onClear}
            disabled={loading && !activeFilterCount}
          >
            Clear
          </Button>
        </Box>
      </Stack>

      {activeFilterCount > 0 && (
        <Box display="flex" gap={1} flexWrap="wrap">
          {search && (
            <Chip
              label={`Keyword: ${search}`}
              size="small"
              onDelete={() => onSearchChange('')}
            />
          )}
          {status && (
            <Chip
              label={`Status: ${formatStatus(status)}`}
              size="small"
              onDelete={() => onStatusChange('')}
            />
          )}
        </Box>
      )}
    </Stack>
  );
};

export default TicketFilters;
