export class ApiError extends Error {
  constructor(message, statusCode = 0, errors = [], originalError = null) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.errors = errors;
    this.originalError = originalError;
    this.isRetryable = isRetryableStatus(statusCode, originalError);
  }
}

const RETRYABLE_STATUS_CODES = new Set([408, 429, 500, 502, 503, 504]);

/** Transient failures only — 4xx client errors are never retried. */
export const isRetryableStatus = (statusCode, originalError = null) => {
  if (!statusCode && originalError?.code === 'ERR_NETWORK') {
    return true;
  }

  return RETRYABLE_STATUS_CODES.has(statusCode);
};

export const normalizeApiError = (error, fallback = 'Something went wrong') => {
  if (error instanceof ApiError) {
    return error;
  }

  const statusCode = error?.response?.status || 0;
  const responseData = error?.response?.data;
  const message = responseData?.message || error?.message || fallback;
  const errors = responseData?.errors || [];

  return new ApiError(message, statusCode, errors, error);
};
