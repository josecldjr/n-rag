import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { getWebSocketClient } from '../services/websocketClient';
import { EventType } from '../types/websocket';

export function useCaseWebSocket(caseId: string | undefined) {
  const queryClient = useQueryClient();
  const clientRef = useRef<ReturnType<typeof getWebSocketClient> | null>(null);
  const isSubscribedRef = useRef(false);

  useEffect(() => {
    if (!caseId) return;

    const client = getWebSocketClient();
    clientRef.current = client;

    // Ensure connection
    if (!client.isConnected()) {
      client.connect().catch((error) => {
        console.error('[useCaseWebSocket] Failed to connect:', error);
      });
    }

    // Subscribe to case events
    if (!isSubscribedRef.current) {
      client.subscribeToCase(caseId);
      isSubscribedRef.current = true;
    }

    // Listen for file created events in this case
    const unsubscribeFileCreated = client.onEvent(EventType.FILE_CREATED, (event) => {
      if (event.type === EventType.FILE_CREATED) {
        const fileEvent = event as { data: { caseId: string } };
        if (fileEvent.data.caseId === caseId) {
          // Invalidate and refetch files for this case
          queryClient.invalidateQueries({ queryKey: ['files', 'case', caseId] });
        }
      }
    });

    // Listen for file processing status changes
    const unsubscribeFileProcessing = client.onEvent(
      EventType.FILE_PROCESSING_STATUS_CHANGED,
      (event) => {
        if (event.type === EventType.FILE_PROCESSING_STATUS_CHANGED) {
          const statusEvent = event as { data: { fileId: string; caseId: string } };
          if (statusEvent.data.caseId === caseId) {
            // Update specific file or invalidate files list
            queryClient.invalidateQueries({ queryKey: ['files', 'case', caseId] });
            // Also invalidate specific file details if viewing
            queryClient.invalidateQueries({
              queryKey: ['files', 'detail', caseId, statusEvent.data.fileId],
            });
          }
        }
      }
    );

    // Listen for file deleted events
    const unsubscribeFileDeleted = client.onEvent(EventType.FILE_DELETED, (event) => {
      if (event.type === EventType.FILE_DELETED) {
        const deleteEvent = event as { data: { fileId: string; caseId: string } };
        if (deleteEvent.data.caseId === caseId) {
          // Invalidate files list
          queryClient.invalidateQueries({ queryKey: ['files', 'case', caseId] });
        }
      }
    });

    // Listen for case updated events
    const unsubscribeCaseUpdated = client.onEvent(EventType.CASE_UPDATED, (event) => {
      if (event.type === EventType.CASE_UPDATED) {
        const caseEvent = event as { data: { id: string } };
        if (caseEvent.data.id === caseId) {
          // Invalidate case query
          queryClient.invalidateQueries({ queryKey: ['case', caseId] });
        }
      }
    });

    // Listen for case deleted events
    const unsubscribeCaseDeleted = client.onEvent(EventType.CASE_DELETED, (event) => {
      if (event.type === EventType.CASE_DELETED) {
        const caseEvent = event as { data: { id: string } };
        if (caseEvent.data.id === caseId) {
          // Invalidate case query
          queryClient.invalidateQueries({ queryKey: ['case', caseId] });
        }
      }
    });

    return () => {
      unsubscribeFileCreated();
      unsubscribeFileProcessing();
      unsubscribeFileDeleted();
      unsubscribeCaseUpdated();
      unsubscribeCaseDeleted();
    };
  }, [caseId, queryClient]);

  useEffect(() => {
    // Cleanup on unmount or caseId change
    return () => {
      if (clientRef.current && caseId && isSubscribedRef.current) {
        clientRef.current.unsubscribeFromCase(caseId);
        isSubscribedRef.current = false;
      }
    };
  }, [caseId]);

  return {
    isConnected: clientRef.current?.isConnected() ?? false,
  };
}

