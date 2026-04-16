import { useEffect, useState, useRef } from 'react';
import { Client } from '@stomp/stompjs';
import { useQueryClient } from '@tanstack/react-query';

const WS_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace('http', 'ws') + '/ws/websocket';

export function useWebSocket(projectIds?: string | string[]) {
  const [connected, setConnected] = useState(false);
  const clientRef = useRef<Client | null>(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    const ids = Array.isArray(projectIds) ? projectIds : (projectIds ? [projectIds] : []);
    if (ids.length === 0) return;

    const client = new Client({
      brokerURL: WS_URL,
      reconnectDelay: 5000,
      onConnect: () => {
        setConnected(true);
        ids.forEach((id) => {
          client.subscribe(`/topic/projects/${id}`, () => {
            queryClient.invalidateQueries({ queryKey: ['project', id] });
            queryClient.invalidateQueries({ queryKey: ['projectStats', id] });
          });
        });
      },
      onDisconnect: () => setConnected(false),
      onStompError: () => setConnected(false),
      onWebSocketClose: () => setConnected(false),
    });

    clientRef.current = client;

    try {
      client.activate();
    } catch {
      // WebSocket server not available — stay offline
      setConnected(false);
    }

    return () => {
      client.deactivate();
      clientRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(projectIds), queryClient]);

  return { connected };
}
