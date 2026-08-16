import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { env } from '../../../shared/config/env';
import { tokenStorage } from '../../../shared/lib/tokenStorage';
import type { ChatSocket, UserId } from '../types/chat.types';

export function useChatSocket(userId: UserId | undefined) {
  const [socket, setSocket] = useState<ChatSocket | null>(null);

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

    const nextSocket: ChatSocket = io(env.apiUrl, {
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
