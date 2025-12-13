import { useEffect, useRef } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getChatsByCase, getChatMessages, sendChatMessage } from '../api/chatApi';
import { getWebSocketClient } from '../services/websocketClient';
import { EventType, WebSocketEvent } from '../types/websocket';
import toast from 'react-hot-toast';

export function useChatsByCase(caseId: string | undefined) {
  return useQuery({
    queryKey: ['chats', 'case', caseId],
    queryFn: () => getChatsByCase(caseId!),
    enabled: !!caseId,
  });
}

export function useChatMessages(chatId: string | undefined) {
  return useQuery({
    queryKey: ['chatMessages', chatId],
    queryFn: () => getChatMessages(chatId!),
    enabled: !!chatId,
  });
}

export function useSendChatMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ chatId, content }: { chatId: string; content: string }) =>
      sendChatMessage(chatId, content),
    // Removed onSuccess since WebSocket events will update the UI in real-time
    onError: (_error, variables) => {
      // If there's an error sending the message, invalidate to refetch current state
      queryClient.invalidateQueries({ queryKey: ['chatMessages', variables.chatId] });
    },
  });
}

export function useChatWebSocket(chatId: string | undefined, caseId: string | undefined) {
  const queryClient = useQueryClient();
  const clientRef = useRef<ReturnType<typeof getWebSocketClient> | null>(null);
  const isConnectingRef = useRef(false);

  useEffect(() => {
    if (!chatId || !caseId) return;

    const client = getWebSocketClient();
    clientRef.current = client;

    // Ensure connection immediately and wait for it
    const ensureConnection = async () => {
      if (isConnectingRef.current) return;
      
      if (!client.isConnected()) {
        isConnectingRef.current = true;
        try {
          await client.connect();
          console.log('[useChatWebSocket] Connected successfully');
        } catch (error) {
          console.error('[useChatWebSocket] Failed to connect:', error);
        } finally {
          isConnectingRef.current = false;
        }
      }
      
      // Subscribe to case events (will be queued if not connected yet)
      client.subscribeToCase(caseId);
    };

    ensureConnection();

    // Listen for chat message events
    const unsubscribeChatMessageCreated = client.onEvent(
      EventType.CHAT_MESSAGE_CREATED,
      (event: WebSocketEvent) => {
        if (event.type === EventType.CHAT_MESSAGE_CREATED) {
          const chatEvent = event as { data: { chatId: string; messageId: string; role: string; content: string } };
          if (chatEvent.data.chatId === chatId) {
            // Invalidate messages query to trigger refetch
            queryClient.invalidateQueries({ queryKey: ['chatMessages', chatId] });
          }
        }
      }
    );

    // Listen for chat error events
    const unsubscribeChatMessageError = client.onEvent(
      EventType.CHAT_MESSAGE_ERROR,
      (event: WebSocketEvent) => {
        if (event.type === EventType.CHAT_MESSAGE_ERROR) {
          const errorEvent = event as { data: { chatId: string; error: string; role: string } };
          if (errorEvent.data.chatId === chatId && errorEvent.data.role === 'assistant') {
            toast.error(`Failed to generate assistant response: ${errorEvent.data.error}`);
          }
        }
      }
    );

    return () => {
      unsubscribeChatMessageCreated();
      unsubscribeChatMessageError();
    };
  }, [chatId, caseId, queryClient]);

  return {
    isConnected: clientRef.current?.isConnected() ?? false,
  };
}

