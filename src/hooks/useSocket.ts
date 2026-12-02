'use client';

import { useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { env } from '@/lib/config/env';
import { getStoredToken } from '@/lib/api/client';

export type SocketStatus = 'connected' | 'connecting' | 'disconnected';

interface UseSocketOptions {
  onSosUpdate?: (data: unknown) => void;
}

export function useSocket(options?: UseSocketOptions) {
  const [status, setStatus] = useState<SocketStatus>('connecting');
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    // Extract base origin URL from API URL (e.g. http://localhost:5000)
    const apiUrl = new URL(env.NEXT_PUBLIC_API_URL);
    const socketOrigin = `${apiUrl.protocol}//${apiUrl.host}`;

    const token = getStoredToken();

    const socket: Socket = io(socketOrigin, {
      auth: { token },
      query: { token },
      transports: ['websocket', 'polling'],
      autoConnect: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 2000,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setStatus('connected');
      socket.emit('admin:join');
    });

    socket.on('disconnect', () => {
      setStatus('disconnected');
    });

    socket.on('connect_error', () => {
      setStatus('disconnected');
    });

    if (options?.onSosUpdate) {
      socket.on('admin:sos_update', (data) => {
        options.onSosUpdate?.(data);
      });
    }

    return () => {
      socket.emit('admin:leave');
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  return {
    socket: socketRef.current,
    status,
    isConnected: status === 'connected',
  };
}
