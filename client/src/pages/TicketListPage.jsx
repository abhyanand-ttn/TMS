import { useNavigate } from 'react-router-dom';
import { Box, Grid, Pagination, Paper, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import PageHeader from '../components/common/PageHeader';
import RequestState from '../components/common/RequestState';
import LoadingOverlay from '../components/common/LoadingOverlay';
import EmptyState from '../components/common/EmptyState';
import TicketFilters from '../components/tickets/TicketFilters';
import TicketTable from '../components/tickets/TicketTable';
import TicketCard from '../components/tickets/TicketCard';
import useTicketFilters from '../hooks/useTicketFilters';
import { useTicketList } from '../hooks/useTickets';

const TicketListPage = () => {
  const navigate = useNavigate();

  const {
    filters,
    queryFilters,
    page,
    setPage,
    setSearch,
    setStatus,
    clearFilters,
    isSearchPending,
    activeFilterCount,
  } = useTicketFilters({ debounceMs: 400 });

  const {
    tickets,
    pagination,
    isInitialLoading,
    isRefetching,
    error,
    retry,
  } = useTicketList({
    filters: queryFilters,
    page,
  });

  const isFiltering = isRefetching || isSearchPending;

  return (
    <>
      <PageHeader
        title="Tickets"
        subtitle="Search, filter, and manage support requests"
        actionLabel="Create Ticket"
        actionIcon={<AddIcon />}
        onAction={() => navigate('/tickets/new')}
      />

      <Paper sx={{ p: 2, mb: 3, border: '1px solid', borderColor: 'divider' }}>
        <TicketFilters
          search={filters.search}
          status={filters.status}
          onSearchChange={setSearch}
          onStatusChange={setStatus}
          onClear={clearFilters}
          loading={isRefetching}
          searchPending={isSearchPending}
          activeFilterCount={activeFilterCount}
        />
      </Paper>

      <RequestState loading={isInitialLoading} error={error} onRetry={retry}>
        <LoadingOverlay loading={isFiltering}>
          {tickets.length === 0 ? (
            <Paper sx={{ border: '1px solid', borderColor: 'divider' }}>
              <EmptyState
                title="No tickets found"
                description={
                  activeFilterCount
                    ? 'No tickets match your search or status filter.'
                    : 'Create a new ticket to get started.'
                }
                actionLabel="Create Ticket"
                onAction={() => navigate('/tickets/new')}
              />
            </Paper>
          ) : (
            <Paper sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
              <Box sx={{ display: { xs: 'none', md: 'block' } }}>
                <TicketTable tickets={tickets} />
              </Box>

              <Grid container spacing={2} sx={{ display: { xs: 'flex', md: 'none' }, p: 2 }}>
                {tickets.map((ticket) => (
                  <Grid item xs={12} key={ticket._id}>
                    <TicketCard ticket={ticket} />
                  </Grid>
                ))}
              </Grid>

              {pagination.totalPages > 1 && (
                <Box display="flex" justifyContent="space-between" alignItems="center" p={2} borderTop="1px solid" borderColor="divider">
                  <Typography variant="body2" color="text.secondary">
                    Page {pagination.page} of {pagination.totalPages}
                  </Typography>
                  <Pagination
                    count={pagination.totalPages}
                    page={pagination.page}
                    onChange={(_event, nextPage) => setPage(nextPage)}
                    color="primary"
                    disabled={isFiltering}
                  />
                </Box>
              )}
            </Paper>
          )}
        </LoadingOverlay>
      </RequestState>
    </>
  );
};

export default TicketListPage;
