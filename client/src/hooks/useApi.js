import { useCallback, useEffect, useRef, useState } from 'react';
import { normalizeApiError } from '../api/errors';

export const useApi = (asyncFn, options = {}) => {
  const {
    immediate = false,
    enabled = true,
    onSuccess,
    onError,
  } = options;

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState(null);
  const [hasFetched, setHasFetched] = useState(false);
  const lastArgsRef = useRef([]);
  const asyncFnRef = useRef(asyncFn);

  // Keep latest callback without re-triggering effects on every render
  asyncFnRef.current = asyncFn;

  const execute = useCallback(async (...args) => {
    lastArgsRef.current = args;
    setLoading(true);
    setError(null);

    try {
      const result = await asyncFnRef.current(...args);

      if (result == null) {
        return null;
      }

      setData(result);
      setHasFetched(true);
      onSuccess?.(result);
      return result;
    } catch (err) {
      const apiError = normalizeApiError(err);
      setError(apiError);
      onError?.(apiError);
      return null;
    } finally {
      setLoading(false);
    }
  }, [onSuccess, onError]);

  const retry = useCallback(() => execute(...lastArgsRef.current), [execute]);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
    setHasFetched(false);
  }, []);

  useEffect(() => {
    if (immediate && enabled) {
      execute();
    }
  }, [immediate, enabled, execute]);

  return {
    data,
    loading,
    error,
    hasFetched,
    // Distinguish first load (show full-page loader) from background refetch (show overlay)
    isInitialLoading: loading && !hasFetched,
    isRefetching: loading && hasFetched,
    execute,
    retry,
    reset,
    setData,
  };
};

export const useMutation = (asyncFn, options = {}) => {
  const {
    successMessage,
    onSuccess,
    onError,
    showErrorToast = false,
  } = options;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const asyncFnRef = useRef(asyncFn);
  const optionsRef = useRef(options);

  asyncFnRef.current = asyncFn;
  optionsRef.current = options;

  const execute = useCallback(async (...args) => {
    setLoading(true);
    setError(null);

    try {
      const result = await asyncFnRef.current(...args);
      const message = optionsRef.current.successMessage;

      if (message) {
        optionsRef.current.onShowSuccess?.(message);
      }

      onSuccess?.(result);
      return result;
    } catch (err) {
      const apiError = normalizeApiError(err);
      setError(apiError);

      if (showErrorToast) {
        optionsRef.current.onShowError?.(apiError.message);
      }

      onError?.(apiError);
      return null;
    } finally {
      setLoading(false);
    }
  }, [onSuccess, onError, showErrorToast]);

  const clearError = useCallback(() => setError(null), []);

  return { execute, loading, error, clearError };
};
