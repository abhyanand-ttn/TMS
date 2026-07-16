const ApiError = require('../utils/ApiError');
const { ticketRepository } = require('../repositories');
const { validateStatusTransition } = require('../utils/statusTransitions');

const isAgentOrAdmin = (user) => ['agent', 'admin'].includes(user.role);

/**
 * Customers may only access tickets they created.
 * createdBy may be a populated document or a raw ObjectId depending on query.
 */
const canAccessTicket = (ticket, user) => {
  if (isAgentOrAdmin(user)) {
    return true;
  }

  return ticket.createdBy._id.toString() === user._id.toString()
    || ticket.createdBy.toString() === user._id.toString();
};

/** Agents/admins see all tickets; customers are scoped to their own. */
const buildListFilter = (query, user) => {
  const filter = {};

  if (!isAgentOrAdmin(user)) {
    filter.createdBy = user._id;
  }

  if (query.status) {
    filter.status = query.status;
  }

  if (query.search) {
    filter.$or = [
      { title: { $regex: query.search, $options: 'i' } },
      { description: { $regex: query.search, $options: 'i' } },
    ];
  }

  return filter;
};

const getTickets = async (query, user) => {
  const filter = buildListFilter(query, user);

  return ticketRepository.findWithFilters(filter, {
    page: query.page,
    limit: query.limit,
    sort: query.sort,
  });
};

const createTicket = async (data, user) => {
  return ticketRepository.create({
    ...data,
    createdBy: user._id,
  });
};

const getTicketById = async (id, user) => {
  const ticket = await ticketRepository.findById(id);

  if (!ticket) {
    throw new ApiError(404, 'Ticket not found');
  }

  if (!canAccessTicket(ticket, user)) {
    throw new ApiError(403, 'You do not have permission to view this ticket');
  }

  return ticket;
};

const updateTicket = async (id, data, user) => {
  const ticket = await ticketRepository.findById(id);

  if (!ticket) {
    throw new ApiError(404, 'Ticket not found');
  }

  if (!canAccessTicket(ticket, user)) {
    throw new ApiError(403, 'You do not have permission to update this ticket');
  }

  const updated = await ticketRepository.updateById(id, data);

  return updated;
};

const updateStatus = async (id, { status }, user) => {
  if (!isAgentOrAdmin(user)) {
    throw new ApiError(403, 'Only agents and admins can update ticket status');
  }

  const ticket = await ticketRepository.findById(id);

  if (!ticket) {
    throw new ApiError(404, 'Ticket not found');
  }

  const validation = validateStatusTransition(ticket.status, status);

  // 409 Conflict — business rule violation, not a permission error
  if (!validation.valid) {
    throw new ApiError(409, validation.message);
  }

  const updated = await ticketRepository.updateById(id, { status });

  return updated;
};

module.exports = {
  getTickets,
  createTicket,
  getTicketById,
  updateTicket,
  updateStatus,
};
