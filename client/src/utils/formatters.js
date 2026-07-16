import { STATUS_LABELS, PRIORITY_LABELS } from './constants';
import { normalizeApiError } from '../api/errors';

export const formatStatus = (status) => STATUS_LABELS[status] || status;

export const formatPriority = (priority) => PRIORITY_LABELS[priority] || priority;

export const formatDate = (dateString) => {
  if (!dateString) return '—';

  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(dateString));
};

export const formatTicketId = (id) => {
  if (!id) return '—';
  return `#${id.slice(-6).toUpperCase()}`;
};

export const getApiErrorMessage = (error, fallback = 'Something went wrong') => {
  return normalizeApiError(error, fallback).message;
};
