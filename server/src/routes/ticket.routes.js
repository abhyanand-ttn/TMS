const express = require('express');
const ticketController = require('../controllers/ticket.controller');
const commentController = require('../controllers/comment.controller');
const validate = require('../middleware/validate');
const ticketValidator = require('../validators/ticket.validator');
const commentValidator = require('../validators/comment.validator');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

router
  .route('/')
  .get(validate(ticketValidator.listQuery, 'query'), ticketController.getTickets)
  .post(validate(ticketValidator.create), ticketController.createTicket);

router
  .route('/:id')
  .get(validate(ticketValidator.ticketIdParam, 'params'), ticketController.getTicketById)
  .put(
    validate(ticketValidator.ticketIdParam, 'params'),
    validate(ticketValidator.update),
    ticketController.updateTicket
  );

router.patch(
  '/:id/status',
  validate(ticketValidator.ticketIdParam, 'params'),
  validate(ticketValidator.statusTransition),
  authorize('agent', 'admin'),
  ticketController.updateStatus
);

router.post(
  '/:id/comments',
  validate(commentValidator.ticketIdParam, 'params'),
  validate(commentValidator.create),
  commentController.addComment
);

router.get(
  '/:id/comments',
  validate(commentValidator.ticketIdParam, 'params'),
  commentController.getComments
);

module.exports = router;
