import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import api, { AUTH_STORAGE_KEY, setAuthUserId, setUnauthorizedHandler } from '../api/axios';

const AuthContext = createContext(null);

const normalizeUser = (userData) => ({
  id: String(userData.id || userData._id),
  name: userData.name || 'User',
  role: userData.role || 'customer',
});

const loadStoredUser = () => {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? normalizeUser(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
};

const AUTH_INIT_TIMEOUT_MS = 8000;

/** Race a promise against a timeout — prevents auth init from blocking the UI indefinitely. */
const withTimeout = (promise, ms = AUTH_INIT_TIMEOUT_MS) => Promise.race([
  promise,
  new Promise((_, reject) => {
    setTimeout(() => reject(new Error('Authentication request timed out')), ms);
  }),
]);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => loadStoredUser());
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [userDialogOpen, setUserDialogOpen] = useState(false);
  const initStartedRef = useRef(false);

  const clearSession = useCallback(() => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setUser(null);
    setAuthUserId(null);
  }, []);

  const persistUser = useCallback((userData) => {
    const normalized = normalizeUser(userData);
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(normalized));
    setAuthUserId(normalized.id);
    setUser(normalized);
    return normalized;
  }, []);

  const loginDemoUser = useCallback(async () => {
    try {
      const { data } = await api.get('/dev/users', { skipRetry: true });
      const demoUser = data.data.find((item) => item.role === 'customer') || data.data[0];

      if (!demoUser) {
        return null;
      }

      return persistUser({
        id: demoUser._id,
        name: demoUser.name,
        role: demoUser.role,
      });
    } catch {
      return null;
    }
  }, [persistUser]);

  const validateCurrentUser = useCallback(async () => {
    try {
      const { data } = await api.get('/auth/me', { skipRetry: true });
      return persistUser({
        id: data.data._id,
        name: data.data.name,
        role: data.data.role,
      });
    } catch {
      return null;
    }
  }, [persistUser]);

  useEffect(() => {
    setAuthUserId(user?.id || null);
  }, [user]);

  useEffect(() => {
    let handlingUnauthorized = false;

    // Re-authenticate on 401: clear stale session, then auto-login demo user in dev
    setUnauthorizedHandler(async () => {
      if (handlingUnauthorized) return;
      handlingUnauthorized = true;

      try {
        clearSession();
        if (import.meta.env.DEV) {
          await loginDemoUser();
        }
      } finally {
        handlingUnauthorized = false;
      }
    });

    return () => setUnauthorizedHandler(null);
  }, [clearSession, loginDemoUser]);

  useEffect(() => {
    if (initStartedRef.current) return;
    initStartedRef.current = true;

    let active = true;

    const initAuth = async () => {
      const stored = loadStoredUser();

      if (stored?.id) {
        setAuthUserId(stored.id);
      }

      // Unblock the UI immediately; validate session in the background
      if (active) {
        setIsAuthReady(true);
      }

      try {
        let authenticatedUser = null;

        if (stored?.id) {
          authenticatedUser = await withTimeout(validateCurrentUser()).catch(() => null);
        }

        if (!authenticatedUser && import.meta.env.DEV) {
          authenticatedUser = await withTimeout(loginDemoUser()).catch(() => null);
        }

        if (!active) return;

        if (!authenticatedUser && stored?.id) {
          clearSession();
        }
      } catch {
        // Background auth validation failed; UI stays usable with cached or empty session.
      }
    };

    initAuth();

    return () => {
      active = false;
    };
  }, [clearSession, loginDemoUser, validateCurrentUser]);

  const login = useCallback((userData) => {
    persistUser(userData);
    setUserDialogOpen(false);
  }, [persistUser]);

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const openUserDialog = useCallback(() => {
    setUserDialogOpen(true);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user?.id),
      isAuthReady,
      isAgent: user?.role === 'agent' || user?.role === 'admin',
      userDialogOpen,
      setUserDialogOpen,
      openUserDialog,
      login,
      logout,
    }),
    [user, isAuthReady, userDialogOpen, openUserDialog, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
};
