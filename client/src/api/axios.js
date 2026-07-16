import axios from 'axios';
import { attachRetryInterceptor } from './retry';
import { normalizeApiError } from './errors';

export const AUTH_STORAGE_KEY = 'ticket_app_user';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

let onUnauthorized = null;

export const getStoredUserId = () => {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;

    const user = JSON.parse(raw);
    const id = user?.id || user?._id;
    return id ? String(id) : null;
  } catch {
    return null;
  }
};

export const setUnauthorizedHandler = (handler) => {
  onUnauthorized = handler;
};

// Attach demo user ID to every request; mirrors server authenticate middleware
api.interceptors.request.use((config) => {
  const userId = getStoredUserId();

  if (userId) {
    config.headers['x-user-id'] = userId;
  }

  if (config.url?.includes('/auth/me')) {
    // Avoid infinite loop: /auth/me returning 401 must not trigger re-auth
    config.skipUnauthorizedHandler = true;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error?.response?.status === 401
      && onUnauthorized
      && !error.config?.skipUnauthorizedHandler
    ) {
      onUnauthorized();
    }

    return Promise.reject(normalizeApiError(error));
  }
);

attachRetryInterceptor(api);

export const setAuthUserId = (userId) => {
  if (userId) {
    api.defaults.headers.common['x-user-id'] = String(userId);
  } else {
    delete api.defaults.headers.common['x-user-id'];
  }
};

export default api;
