import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { tokens, type UserTokens } from '../api/tokens';
import { useAppSelector } from '../service/redux/hooks';

const SocketContext = createContext<Socket | null | undefined>(undefined);

/**
 * One Socket.IO connection per signed-in user, opened on sign-in and closed on
 * sign-out. If the access token expired, the server refreshes the session during
 * the handshake and sends the new pair as `newTokens`, which is stored here.
 */
export const SocketProvider = ({ children }: { children: ReactNode }) => {
  const userId = useAppSelector((state) => state.user.userId);
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    const token = tokens.userAccess();
    const refreshToken = tokens.userRefresh();
    if (!userId || !token || !refreshToken) return;

    const connection = io(import.meta.env.VITE_SOCKET_BASE_URL, {
      transports: ['websocket'],
      // A function, so reconnects send the latest tokens rather than the first ones.
      auth: (cb) => cb({ token: tokens.userAccess(), refreshToken: tokens.userRefresh() }),
    });
    connection.on('newTokens', (next: UserTokens) => tokens.setUser(next));
    setSocket(connection);

    return () => {
      connection.removeAllListeners();
      connection.disconnect();
      setSocket(null);
    };
  }, [userId]);

  return <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useSocket = (): Socket | null => {
  const socket = useContext(SocketContext);
  if (socket === undefined) throw new Error('useSocket must be used within a SocketProvider');
  return socket;
};
