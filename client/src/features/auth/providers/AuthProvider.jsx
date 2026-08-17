import { useCallback, useEffect, useMemo, useState } from 'react';
import { refreshAccessToken } from '../../../shared/api/httpClient';
import { decodeJwtPayload, isJwtExpired } from '../../../shared/lib/jwt';
import { tokenStorage } from '../../../shared/lib/tokenStorage';
import {
  loginRequest,
  logoutRequest,
  registerRequest,
} from '../api/auth.api';
import { AuthContext } from '../context/AuthContext';

function getUserFromToken(accessToken) {
  const payload = decodeJwtPayload(accessToken);

  if (
    !payload ||
    typeof payload.id !== 'string' ||
    typeof payload.username !== 'string'
  ) {
    return null;
  }

  return {
    id: payload.id,
    username: payload.username,
    ...(typeof payload.email === 'string' ? { email: payload.email } : {}),
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('loading');

  const applyAccessToken = useCallback((accessToken) => {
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

    async function restoreSession() {
      try {
        const storedToken = tokenStorage.get();
        const accessToken =
          storedToken && !isJwtExpired(storedToken)
            ? storedToken
            : await refreshAccessToken();

        if (!isMounted) {
          return;
        }

        applyAccessToken(accessToken);
      } catch {
        tokenStorage.clear();

        if (isMounted) {
          setUser(null);
          setStatus('unauthenticated');
        }
      }
    }

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, [applyAccessToken]);

  const login = useCallback(
    async (credentials) => {
      const { accessToken } = await loginRequest(credentials);
      applyAccessToken(accessToken);
    },
    [applyAccessToken]
  );

  const register = useCallback(
    async (formData) => {
      await registerRequest(formData);
      await login({
        email: formData.email,
        password: formData.password,
      });
    },
    [login]
  );

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } catch {
      // Local logout should still finish if the server session is unavailable.
    } finally {
      tokenStorage.clear();
      setUser(null);
      setStatus('unauthenticated');
    }
  }, []);

  const value = useMemo(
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
