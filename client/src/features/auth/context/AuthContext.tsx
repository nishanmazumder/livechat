import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { refreshAccessToken } from '../../../shared/api/httpClient';
import { decodeJwtPayload, isJwtExpired } from '../../../shared/lib/jwt';
import { tokenStorage } from '../../../shared/lib/tokenStorage';
import {
  loginRequest,
  logoutRequest,
  registerRequest,
} from '../api/auth.api';
import type {
  AuthContextValue,
  AuthStatus,
  AuthUser,
  LoginCredentials,
  RegisterInput,
} from '../types/auth.types';

export const AuthContext = createContext<AuthContextValue | undefined>(
  undefined
);

interface AuthProviderProps {
  children: ReactNode;
}

function getUserFromToken(accessToken: string): AuthUser | null {
  const payload = decodeJwtPayload(accessToken);

  if (
    !payload ||
    typeof payload.id !== 'string' ||
    typeof payload.username !== 'string'
  ) {
    return null;
  }

  const user: AuthUser = {
    id: payload.id,
    username: payload.username,
  };

  if (typeof payload.email === 'string') {
    user.email = payload.email;
  }

  return user;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>('loading');

  const applyAccessToken = useCallback((accessToken: string) => {
    const authenticatedUser = getUserFromToken(accessToken);

    if (!authenticatedUser) {
      throw new Error('The server returned an invalid access token.');
    }

    tokenStorage.set(accessToken);
    setUser(authenticatedUser);
    setStatus('authenticated');
  }, []);

  useEffect(() => {
    let isMounted = true;

    const restoreSession = async () => {
      try {
        const storedToken = tokenStorage.get();
        const accessToken =
          storedToken && !isJwtExpired(storedToken)
            ? storedToken
            : await refreshAccessToken();

        if (!isMounted) {
          return;
        }

        const authenticatedUser = getUserFromToken(accessToken);

        if (!authenticatedUser) {
          throw new Error('Unable to restore the authenticated user.');
        }

        tokenStorage.set(accessToken);
        setUser(authenticatedUser);
        setStatus('authenticated');
      } catch {
        tokenStorage.clear();

        if (isMounted) {
          setUser(null);
          setStatus('unauthenticated');
        }
      }
    };

    void restoreSession();

    return () => {
      isMounted = false;
    };
  }, []);

  const login = useCallback(
    async (credentials: LoginCredentials) => {
      const { accessToken } = await loginRequest(credentials);
      applyAccessToken(accessToken);
    },
    [applyAccessToken]
  );

  const register = useCallback(
    async (input: RegisterInput) => {
      await registerRequest(input);
      await login({ email: input.email, password: input.password });
    },
    [login]
  );

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } catch {
      // Local logout must still complete if the server session is already gone.
    } finally {
      tokenStorage.clear();
      setUser(null);
      setStatus('unauthenticated');
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      status,
      isAuthenticated: status === 'authenticated' && user !== null,
      login,
      register,
      logout,
    }),
    [login, logout, register, status, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
