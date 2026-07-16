import { useCallback, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { ticketService } from '../services';
import { useApi, useMutation } from './useApi';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { buildTicketListParams } from '../utils/ticketQuery';

const AUTH_REQUIRED_MESSAGE = 'Set a user ID in the navbar to continue.';

export const useTicketList = ({ filters, page, enabled = true }) => {
  const location = useLocation();
  const { isAuthenticated, isAuthReady } = useAuth();

  const fetchTickets = useCallback(async () => {
    if (!isAuthenticated) {
      throw new Error(AUTH_REQUIRED_MESSAGE);
    }

    return ticketService.getTickets(buildTicketListParams({ filters, page }));
  }, [filters, page, isAuthenticated]);

  const {
    data,
    loading,
    error,
    execute,
    retry,
    isInitialLoading,
    isRefetching,
  } = useApi(fetchTickets);

  // location.key changes on navigation — refetch when returning from detail/create
  useEffect(() => {
    if (enabled && isAuthReady && isAuthenticated) {
      execute();
    }
  }, [enabled, isAuthReady, isAuthenticated, execute, location.key]);

  return {
    tickets: data?.data ?? [],
    pagination: data?.pagination ?? { page: 1, totalPages: 1 },
    loading,
    isInitialLoading,
    isRefetching,
    error,
    retry,
    refetch: execute,
  };
};

export const useDashboardTickets = (enabled = true) => {
  const location = useLocation();
  const { isAuthenticated, isAuthReady } = useAuth();

  const fetchTickets = useCallback(async () => {
    if (!isAuthenticated) {
      throw new Error(AUTH_REQUIRED_MESSAGE);
    }

    return ticketService.getTickets({ limit: 100 });
  }, [isAuthenticated]);

  const { data, loading, error, execute, retry, isInitialLoading } = useApi(fetchTickets);

  // location.key changes on navigation — refetch when returning from detail/create
  useEffect(() => {
    if (enabled && isAuthReady && isAuthenticated) {
      execute();
    }
  }, [enabled, isAuthReady, isAuthenticated, execute, location.key]);

  return {
    tickets: data?.data ?? [],
    loading,
    isInitialLoading,
    error,
    retry,
    refetch: execute,
  };
};

export const useTicket = (id, enabled = true, initialTicket = null) => {
  const { isAuthenticated, isAuthReady } = useAuth();

  const fetchTicket = useCallback(async () => {
    if (!isAuthenticated) {
      throw new Error(AUTH_REQUIRED_MESSAGE);
    }

    return ticketService.getTicketById(id);
  }, [id, isAuthenticated]);

  const { data, loading, error, execute, retry, setData } = useApi(fetchTicket);

  useEffect(() => {
    // Seed from list navigation state to avoid a blank flash before the API responds
    if (initialTicket?._id === id) {
      setData(initialTicket);
    }
  }, [id, initialTicket, setData]);

  useEffect(() => {
    if (enabled && id && isAuthReady && isAuthenticated) {
      execute();
    }
  }, [enabled, id, isAuthReady, isAuthenticated, execute]);

  return {
    ticket: data,
    loading,
    error,
    retry,
    refetch: execute,
    setTicket: setData,
  };
};

export const useCreateTicket = (onSuccess) => {
  const { showSuccess, showError } = useToast();
  const { isAuthenticated, isAuthReady } = useAuth();
  const authRef = useRef({ isAuthenticated, isAuthReady });

  // Read latest auth state inside mutation without stale closure on submit
  authRef.current = { isAuthenticated, isAuthReady };

  return useMutation(
    async (payload) => {
      if (!authRef.current.isAuthReady) {
        throw new Error('Authentication is still loading. Please try again.');
      }

      if (!authRef.current.isAuthenticated) {
        throw new Error(AUTH_REQUIRED_MESSAGE);
      }

      return ticketService.createTicket(payload);
    },
    {
      successMessage: 'Ticket created successfully',
      onShowSuccess: showSuccess,
      onSuccess,
      showErrorToast: true,
      onShowError: showError,
    }
  );
};

export const useUpdateTicket = (onSuccess) => {
  const { showSuccess } = useToast();

  return useMutation(
    (id, payload) => ticketService.updateTicket(id, payload),
    {
      successMessage: 'Ticket updated successfully',
      onShowSuccess: showSuccess,
      onSuccess,
    }
  );
};

export const useUpdateTicketStatus = (onSuccess) => {
  const { showSuccess } = useToast();

  return useMutation(
    (id, status) => ticketService.updateTicketStatus(id, status),
    {
      successMessage: 'Ticket status updated successfully',
      onShowSuccess: showSuccess,
      onSuccess,
    }
  );
};

export const useAddComment = (onSuccess) => {
  const { showSuccess } = useToast();

  return useMutation(
    (id, message) => ticketService.addComment(id, message),
    {
      successMessage: 'Comment added successfully',
      onShowSuccess: showSuccess,
      onSuccess,
    }
  );
};

export const useTicketComments = (ticketId, enabled = true) => {
  const { isAuthenticated, isAuthReady } = useAuth();

  const fetchComments = useCallback(async () => {
    if (!isAuthenticated) {
      throw new Error(AUTH_REQUIRED_MESSAGE);
    }

    return ticketService.getComments(ticketId);
  }, [ticketId, isAuthenticated]);

  const { data, loading, error, execute, retry, setData } = useApi(fetchComments);

  useEffect(() => {
    if (enabled && ticketId && isAuthReady && isAuthenticated) {
      execute();
    }
  }, [enabled, ticketId, isAuthReady, isAuthenticated, execute]);

  return {
    comments: data ?? [],
    loading,
    error,
    retry,
    refetch: execute,
    setComments: setData,
  };
};
