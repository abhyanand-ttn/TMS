const ApiError = require('../utils/ApiError');
const { commentRepository, ticketRepository } = require('../repositories');

const isAgentOrAdmin = (user) => ['agent', 'admin'].includes(user.role);

const canAccessTicket = (ticket, user) => {
  if (isAgentOrAdmin(user)) {
    return true;
  }

  const createdById = ticket.createdBy._id
    ? ticket.createdBy._id.toString()
    : ticket.createdBy.toString();

  return createdById === user._id.toString();
};

const addComment = async (ticketId, data, user) => {
  const ticket = await ticketRepository.findById(ticketId);

  if (!ticket) {
    throw new ApiError(404, 'Ticket not found');
  }

  if (!canAccessTicket(ticket, user)) {
    throw new ApiError(403, 'You do not have permission to comment on this ticket');
  }

  return commentRepository.create({
    ticketId,
    message: data.message,
    createdBy: user._id,
  });
};

const getComments = async (ticketId, user) => {
  const ticket = await ticketRepository.findById(ticketId);

  if (!ticket) {
    throw new ApiError(404, 'Ticket not found');
  }

  if (!canAccessTicket(ticket, user)) {
    throw new ApiError(403, 'You do not have permission to view comments on this ticket');
  }

  return commentRepository.findByTicket(ticketId);
};

module.exports = { addComment, getComments };
