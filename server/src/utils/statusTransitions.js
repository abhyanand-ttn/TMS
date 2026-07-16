/**
 * Ticket status state machine — single source of truth for allowed transitions.
 * Enforced server-side in ticket.service.updateStatus(); mirrored on the client
 * in utils/constants.js for UI action buttons only (not authoritative).
 */
const { TICKET_STATUSES } = require('../constants/enums');

const STATUS_LABELS = {
  open: 'Open',
  in_progress: 'In Progress',
  resolved: 'Resolved',
  closed: 'Closed',
  cancelled: 'Cancelled',
};

/** Adjacency list: each status maps to its valid target statuses. */
const ALLOWED_TRANSITIONS = {
  open: ['in_progress', 'cancelled'],
  in_progress: ['resolved', 'cancelled'],
  resolved: ['closed'],
  closed: [],
  cancelled: [],
};

/** Terminal states reject all further transitions. */
const TERMINAL_STATUSES = ['closed', 'cancelled'];

const formatStatusLabel = (status) => STATUS_LABELS[status] || status;

const isValidTransition = (fromStatus, toStatus) => {
  if (!fromStatus || !toStatus || fromStatus === toStatus) {
    return false;
  }

  return ALLOWED_TRANSITIONS[fromStatus]?.includes(toStatus) ?? false;
};

const getAllowedTransitions = (fromStatus) => ALLOWED_TRANSITIONS[fromStatus] ?? [];

const getTransitionErrorMessage = (fromStatus, toStatus) => {
  if (!TICKET_STATUSES.includes(fromStatus)) {
    return `Invalid current status '${fromStatus}'`;
  }

  if (!TICKET_STATUSES.includes(toStatus)) {
    return `Invalid target status '${toStatus}'`;
  }

  if (fromStatus === toStatus) {
    return `Ticket is already in '${formatStatusLabel(fromStatus)}' status`;
  }

  if (TERMINAL_STATUSES.includes(fromStatus)) {
    return `Cannot change status from '${formatStatusLabel(fromStatus)}' because it is a terminal state`;
  }

  const allowedLabels = getAllowedTransitions(fromStatus)
    .map(formatStatusLabel)
    .join(', ');

  return `Invalid status transition from '${formatStatusLabel(fromStatus)}' to '${formatStatusLabel(toStatus)}'. Allowed transitions: ${allowedLabels}`;
};

const validateStatusTransition = (fromStatus, toStatus) => {
  if (isValidTransition(fromStatus, toStatus)) {
    return { valid: true };
  }

  return {
    valid: false,
    message: getTransitionErrorMessage(fromStatus, toStatus),
  };
};

module.exports = {
  STATUS_LABELS,
  ALLOWED_TRANSITIONS,
  TERMINAL_STATUSES,
  formatStatusLabel,
  isValidTransition,
  getAllowedTransitions,
  getTransitionErrorMessage,
  validateStatusTransition,
  TICKET_STATUSES,
};
