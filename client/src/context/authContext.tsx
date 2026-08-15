import { useState, createContext, useEffect, useContext } from 'react';
import { parseJwt } from '../utils/jwtParser.ts';
import API, { refreshAccessToken } from '../utils/api.js';
import { useSocket } from '../utils/socket.ts';
import type { User, AuthContextType, UserLogin, JWTDecode, LoginResponse } from '../types/type.ts';


const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User>({});

  const socket = useSocket(user);

  useEffect(() => {
    const checkToken = async () => {
      try {
        const token = localStorage.getItem('accessToken');
        if (token) await refreshAccessToken();
      } catch (error) {
        logout();
        throw error;
      }
    };

    checkToken();

  }, [user]);

  const login = async (crendential: UserLogin) => {
    return await API.post<LoginResponse>('/login', { crendential })
      .then((response) => {
        localStorage.setItem('accessToken', response.data?.accessToken);
        const decode = parseJwt<JWTDecode>(response.data?.accessToken);

        if(decode) {
          setUser({
            id: decode.id,
            username: decode.username,
          });
        }

        return true;
      })
      .catch((error) => {
        throw new Error(error);
      });
  };

  const logout = async () => {
    await API.post('/logout', { userId: user.id })
      .then((response) => {
        if (204 === response.status) {
          localStorage.removeItem('accessToken');
          setUser([]);
        }
      })
      .catch((error) => {
        throw new Error(error);
      });
  };

  return (
    <AuthContext.Provider value={{ user, socket, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
};

export default AuthContext;
