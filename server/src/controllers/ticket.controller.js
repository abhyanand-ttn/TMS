const asyncHandler = require('../middleware/asyncHandler');
const ticketService = require('../services/ticket.service');

const getTickets = asyncHandler(async (req, res) => {
  const result = await ticketService.getTickets(req.query, req.user);
  res.status(200).json({ success: true, ...result });
});

const createTicket = asyncHandler(async (req, res) => {
  const result = await ticketService.createTicket(req.body, req.user);
  res.status(201).json({ success: true, data: result });
});

const getTicketById = asyncHandler(async (req, res) => {
  const result = await ticketService.getTicketById(req.params.id, req.user);
  res.status(200).json({ success: true, data: result });
});

const updateTicket = asyncHandler(async (req, res) => {
  const result = await ticketService.updateTicket(req.params.id, req.body, req.user);
  res.status(200).json({ success: true, data: result });
});

const updateStatus = asyncHandler(async (req, res) => {
  const result = await ticketService.updateStatus(req.params.id, req.body, req.user);
  res.status(200).json({ success: true, data: result });
});

module.exports = {
  getTickets,
  createTicket,
  getTicketById,
  updateTicket,
  updateStatus,
};
