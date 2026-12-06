import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { t } from '@/i18n/translate';
import {
  clearSession,
  readStoredUser,
  readToken,
  saveSession,
} from '@/lib/auth-storage';
import {
  AuthApiError,
  fetchCurrentUser,
  isAuthConfigured,
  loginUser as loginRequest,
  logoutUser as logoutRequest,
  registerUser as registerRequest,
  warmUpAuthBackend,
} from '@/services/auth-api';

/**
 * Authentication state.
 *
 * Statuses:
 *  - loading:      restoring a saved session on launch
 *  - authenticated: a backend-verified user is present
 *  - guest:        no session (auth backend configured, nobody logged in)
 *  - unconfigured: no auth backend env is set (current deployment). The app
 *                  stays fully usable as guest; login/register surfaces
 *                  explain that the account service is not connected yet.
 *  - error:        a saved token exists but /auth/me could not be verified
 *                  (e.g. offline). The token is kept for a later retry.
 *
 * The token is only ever written through auth-storage (SecureStore on
 * native). Passwords are never kept in state beyond the submit call.
 */

const AuthContext = createContext(null);

const fallbackValue = {
  status: 'guest',
  user: null,
  configured: false,
  busy: false,
  error: null,
  login: async () => {
    throw new Error('AuthProvider unavailable');
  },
  register: async () => {
    throw new Error('AuthProvider unavailable');
  },
  logout: async () => {},
  refreshSession: async () => {},
};

export function AuthProvider({ children }) {
  const configured = useMemo(() => isAuthConfigured(), []);
  const [status, setStatus] = useState(configured ? 'loading' : 'unconfigured');
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const refreshSession = useCallback(async () => {
    if (!configured) {
      setStatus('unconfigured');
      setUser(null);
      return null;
    }
    setStatus('loading');
    const token = await readToken();
    if (!token) {
      if (mountedRef.current) {
        setUser(null);
        setStatus('guest');
      }
      return null;
    }
    try {
      const me = await fetchCurrentUser(token);
      await saveSession({ user: me });
      if (mountedRef.current) {
        setUser(me);
        setError(null);
        setStatus('authenticated');
      }
      return me;
    } catch (verifyError) {
      if (verifyError instanceof AuthApiError && verifyError.status === 401) {
        await clearSession();
        if (mountedRef.current) {
          setUser(null);
          setError(t('আপনার সেশন শেষ হয়েছে। আবার লগইন করুন।'));
          setStatus('guest');
        }
        return null;
      }
      // Network/server problem: keep the token, show an honest error so
      // the user can retry instead of being silently logged out.
      const stored = await readStoredUser();
      if (mountedRef.current) {
        setUser(stored);
        setError(
          verifyError instanceof Error
            ? verifyError.message
            : t('সেশন যাচাই করা যাচ্ছে না')
        );
        setStatus('error');
      }
      return stored;
    }
  }, [configured]);

  useEffect(() => {
    let cancelled = false;

    // Defer by one microtask, matching the data hooks: the initial state is
    // already "loading"/"unconfigured", and this keeps the effect itself
    // free of a synchronous setState (react-hooks/set-state-in-effect).
    Promise.resolve().then(() => {
      if (!cancelled) {
        void warmUpAuthBackend();
        void refreshSession();
      }
    });

    return () => {
      cancelled = true;
    };
  }, [refreshSession]);

  const applySession = useCallback(async (session) => {
    const saved = await saveSession(session);
    if (!saved) {
      throw new AuthApiError(t('টোকেন শুধু ডিভাইসের সুরক্ষিত স্টোরেজে রাখা হয়।'), {
        code: 'storage_failed',
      });
    }
    if (mountedRef.current) {
      setUser(session.user);
      setError(null);
      setStatus('authenticated');
    }
    return session.user;
  }, []);

  const login = useCallback(
    async (credentials) => {
      // Prevent duplicate submissions even if a button is double-tapped.
      if (busyRef.current) return null;
      busyRef.current = true;
      setBusy(true);
      setError(null);
      try {
        const session = await loginRequest(credentials);
        return await applySession(session);
      } catch (loginError) {
        if (mountedRef.current) {
          setError(
            loginError instanceof Error
              ? loginError.message
              : t('লগইন সফল হয়নি')
          );
        }
        throw loginError;
      } finally {
        busyRef.current = false;
        if (mountedRef.current) setBusy(false);
      }
    },
    [applySession]
  );

  const register = useCallback(
    async (details) => {
      if (busyRef.current) return null;
      busyRef.current = true;
      setBusy(true);
      setError(null);
      try {
        const session = await registerRequest(details);
        return await applySession(session);
      } catch (registerError) {
        if (mountedRef.current) {
          setError(
            registerError instanceof Error
              ? registerError.message
              : t('রেজিস্ট্রেশন সফল হয়নি')
          );
        }
        throw registerError;
      } finally {
        busyRef.current = false;
        if (mountedRef.current) setBusy(false);
      }
    },
    [applySession]
  );

  const logout = useCallback(async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    try {
      const token = await readToken();
      await logoutRequest(token);
    } finally {
      await clearSession();
      busyRef.current = false;
      if (mountedRef.current) {
        setUser(null);
        setError(null);
        setStatus(configured ? 'guest' : 'unconfigured');
        setBusy(false);
      }
    }
  }, [configured]);

  const value = useMemo(
    () => ({
      status,
      user,
      configured,
      busy,
      error,
      login,
      register,
      logout,
      refreshSession,
    }),
    [status, user, configured, busy, error, login, register, logout, refreshSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext) ?? fallbackValue;
}
