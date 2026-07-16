export const DEFAULT_TICKET_FILTERS = {
  search: '',
  status: '',
};

export const buildTicketListParams = ({
  filters = DEFAULT_TICKET_FILTERS,
  page = 1,
  limit = 10,
  sort = '-createdAt',
} = {}) => {
  const params = { page, limit, sort };

  const search = filters.search?.trim();
  if (search) {
    params.search = search;
  }

  if (filters.status) {
    params.status = filters.status;
  }

  return params;
};
