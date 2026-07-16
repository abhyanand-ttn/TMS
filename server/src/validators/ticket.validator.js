const Joi = require('joi');
const { TICKET_STATUSES, TICKET_PRIORITIES } = require('../constants/enums');

const create = Joi.object({
  title: Joi.string().trim().min(3).max(200).required(),
  description: Joi.string().trim().min(10).max(5000).required(),
  priority: Joi.string().valid(...TICKET_PRIORITIES).default('medium'),
});

const update = Joi.object({
  title: Joi.string().trim().min(3).max(200).required(),
  description: Joi.string().trim().min(10).max(5000).required(),
  priority: Joi.string().valid(...TICKET_PRIORITIES).required(),
});

const listQuery = Joi.object({
  status: Joi.string().valid(...TICKET_STATUSES),
  search: Joi.string().trim().max(200).allow(''),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  sort: Joi.string().valid('createdAt', '-createdAt', 'priority', '-priority').default('-createdAt'),
});

const statusTransition = Joi.object({
  status: Joi.string().valid(...TICKET_STATUSES).required(),
});

const ticketIdParam = Joi.object({
  id: Joi.string().hex().length(24).required(),
});

module.exports = {
  create,
  update,
  listQuery,
  statusTransition,
  ticketIdParam,
  TICKET_STATUSES,
  TICKET_PRIORITIES,
};
