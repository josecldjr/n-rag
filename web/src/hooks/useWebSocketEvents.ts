import { useEffect } from 'react';
import { getWebSocketClient } from '../services/websocketClient';
import { WebSocketEvent, EventType } from '../types/websocket';

export function useWebSocketEvents(
  eventTypes: EventType[],
  onEvent: (event: WebSocketEvent) => void
) {
  useEffect(() => {
    const client = getWebSocketClient();

    if (!client.isConnected()) {
      client.connect().catch((error) => {
        console.error('[useWebSocketEvents] Failed to connect:', error);
      });
    }

    const unsubscribers = eventTypes.map((eventType) =>
      client.onEvent(eventType, onEvent)
    );

    return () => {
      unsubscribers.forEach((unsubscribe) => unsubscribe());
    };
  }, [eventTypes, onEvent]);
}

