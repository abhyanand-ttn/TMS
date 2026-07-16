export const TICKET_STATUSES = ['open', 'in_progress', 'resolved', 'closed', 'cancelled'];

export const TICKET_PRIORITIES = ['low', 'medium', 'high', 'urgent'];

export const USER_ROLES = ['customer', 'agent', 'admin'];

export const STATUS_LABELS = {
  open: 'Open',
  in_progress: 'In Progress',
  resolved: 'Resolved',
  closed: 'Closed',
  cancelled: 'Cancelled',
};

export const PRIORITY_LABELS = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  urgent: 'Urgent',
};

/** Client-side mirror of server statusTransitions — UI hints only, not enforced here. */
export const ALLOWED_TRANSITIONS = {
  open: ['in_progress', 'cancelled'],
  in_progress: ['resolved', 'cancelled'],
  resolved: ['closed'],
  closed: [],
  cancelled: [],
};

export const getAllowedTransitions = (status) => ALLOWED_TRANSITIONS[status] ?? [];
