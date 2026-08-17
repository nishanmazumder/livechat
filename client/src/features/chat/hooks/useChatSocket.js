import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { env } from '../../../shared/config/env';
import { tokenStorage } from '../../../shared/lib/tokenStorage';

export function useChatSocket(userId) {
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (!userId) {
      setSocket(null);
      return undefined;
    }

    const accessToken = tokenStorage.get();

    if (!accessToken) {
      setSocket(null);
      return undefined;
    }

    const nextSocket = io(env.apiUrl, {
      auth: {
        token: accessToken,
      },
      withCredentials: true,
    });

    setSocket(nextSocket);

    return () => {
      nextSocket.disconnect();
    };
  }, [userId]);

  return socket;
}
