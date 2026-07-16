const Joi = require('joi');

const create = Joi.object({
  message: Joi.string().trim().min(1).max(2000).required(),
});

const ticketIdParam = Joi.object({
  id: Joi.string().hex().length(24).required(),
});

module.exports = { create, ticketIdParam };
