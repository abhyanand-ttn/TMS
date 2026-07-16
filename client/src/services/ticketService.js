import api from '../api/axios';

const unwrap = (response) => response.data;

const unwrapData = (response) => response.data.data;

const ticketService = {
  getTickets: async (params = {}) => {
    const response = await api.get('/tickets', { params, skipRetry: true });
    return unwrap(response);
  },

  getTicketById: async (id) => {
    const response = await api.get(`/tickets/${id}`, { skipRetry: true });
    return unwrapData(response);
  },

  createTicket: async (payload) => {
    const response = await api.post('/tickets', payload);
    return unwrapData(response);
  },

  updateTicket: async (id, payload) => {
    const response = await api.put(`/tickets/${id}`, payload);
    return unwrapData(response);
  },

  updateTicketStatus: async (id, status) => {
    const response = await api.patch(`/tickets/${id}/status`, { status });
    return unwrapData(response);
  },

  addComment: async (id, message) => {
    const response = await api.post(`/tickets/${id}/comments`, { message });
    return unwrapData(response);
  },

  getComments: async (id) => {
    const response = await api.get(`/tickets/${id}/comments`, { skipRetry: true });
    return unwrapData(response);
  },
};

export default ticketService;
