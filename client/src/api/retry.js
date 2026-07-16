import { isRetryableStatus } from './errors';

/** Exponential backoff: 1s → 2s → 4s across up to 3 retries. */
const DEFAULT_RETRY_CONFIG = {
  maxRetries: 3,
  retryDelayMs: 1000,
  retryDelayMultiplier: 2,
};

export const sleep = (ms) => new Promise((resolve) => {
  setTimeout(resolve, ms);
});

export const getRetryDelay = (attempt, config = DEFAULT_RETRY_CONFIG) => {
  const multiplier = config.retryDelayMultiplier ** (attempt - 1);
  return config.retryDelayMs * multiplier;
};

export const attachRetryInterceptor = (axiosInstance, config = DEFAULT_RETRY_CONFIG) => {
  axiosInstance.interceptors.response.use(
    (response) => response,
    async (error) => {
      const requestConfig = error.config || error.originalError?.config;

      // Per-request opt-out (e.g. auth calls that should fail fast)
      if (!requestConfig || requestConfig.skipRetry) {
        return Promise.reject(error);
      }

      const originalError = error.originalError || error;
      const statusCode = originalError?.response?.status || error?.response?.status || 0;
      const isRetryable = isRetryableStatus(statusCode, originalError);
      requestConfig.__retryCount = requestConfig.__retryCount || 0;

      if (!isRetryable || requestConfig.__retryCount >= config.maxRetries) {
        return Promise.reject(error);
      }

      requestConfig.__retryCount += 1;
      await sleep(getRetryDelay(requestConfig.__retryCount, config));

      return axiosInstance(requestConfig);
    }
  );
};

export { DEFAULT_RETRY_CONFIG };
