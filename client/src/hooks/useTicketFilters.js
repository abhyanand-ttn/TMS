import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import useDebounce from './useDebounce';
import { DEFAULT_TICKET_FILTERS } from '../utils/ticketQuery';

const useTicketFilters = ({ debounceMs = 400 } = {}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';
  const initialStatus = searchParams.get('status') || '';

  const [filters, setFilters] = useState({
    ...DEFAULT_TICKET_FILTERS,
    search: initialSearch,
    status: initialStatus,
  });
  const [queryFilters, setQueryFilters] = useState({
    ...DEFAULT_TICKET_FILTERS,
    search: initialSearch,
    status: initialStatus,
  });
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(filters.search, debounceMs);

  useEffect(() => {
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || '';

    if (search !== filters.search || status !== filters.status) {
      setFilters((prev) => ({ ...prev, search, status }));
      setQueryFilters((prev) => ({ ...prev, search, status }));
    }
  }, [searchParams]);

  useEffect(() => {
    setQueryFilters((prev) => ({
      ...prev,
      search: debouncedSearch.trim(),
    }));
  }, [debouncedSearch]);

  const isSearchPending = filters.search.trim() !== queryFilters.search;

  const setSearch = (search) => {
    setFilters((prev) => ({ ...prev, search }));
    const next = new URLSearchParams(searchParams);
    if (search.trim()) {
      next.set('search', search.trim());
    } else {
      next.delete('search');
    }
    setSearchParams(next, { replace: true });
  };

  const setStatus = (status) => {
    setFilters((prev) => ({ ...prev, status }));
    setQueryFilters((prev) => ({ ...prev, status }));
    const next = new URLSearchParams(searchParams);
    if (status) {
      next.set('status', status);
    } else {
      next.delete('status');
    }
    setSearchParams(next, { replace: true });
  };

  const clearFilters = () => {
    setFilters(DEFAULT_TICKET_FILTERS);
    setQueryFilters(DEFAULT_TICKET_FILTERS);
    setPage(1);
    setSearchParams({}, { replace: true });
  };

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (queryFilters.search) count += 1;
    if (queryFilters.status) count += 1;
    return count;
  }, [queryFilters]);

  useEffect(() => {
    setPage(1);
  }, [queryFilters.search, queryFilters.status]);

  return {
    filters,
    queryFilters,
    page,
    setPage,
    setSearch,
    setStatus,
    clearFilters,
    isSearchPending,
    activeFilterCount,
  };
};

export default useTicketFilters;
