import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { getWebSocketClient } from '../services/websocketClient';
import { EventType } from '../types/websocket';
import { ProcessingStatus } from '../types/File';
import { FileList } from '../types/File';
import { getFileById } from '../api/fileApi';
import toast from 'react-hot-toast';

export function useCaseWebSocket(caseId: string | undefined) {
  const queryClient = useQueryClient();
  const clientRef = useRef<ReturnType<typeof getWebSocketClient> | null>(null);
  const isSubscribedRef = useRef(false);
  const isConnectingRef = useRef(false);

  useEffect(() => {
    if (!caseId) return;

    const client = getWebSocketClient();
    clientRef.current = client;

    // Ensure connection immediately and wait for it
    const ensureConnection = async () => {
      if (isConnectingRef.current) return;
      
      if (!client.isConnected()) {
        isConnectingRef.current = true;
        try {
          await client.connect();
          console.log('[useCaseWebSocket] Connected successfully');
        } catch (error) {
          console.error('[useCaseWebSocket] Failed to connect:', error);
        } finally {
          isConnectingRef.current = false;
        }
      }
      
      // Subscribe to case events (will be queued if not connected yet)
      if (!isSubscribedRef.current) {
        client.subscribeToCase(caseId);
        isSubscribedRef.current = true;
      }
    };

    ensureConnection();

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
      async (event) => {
        if (event.type === EventType.FILE_PROCESSING_STATUS_CHANGED) {
          const statusEvent = event as { 
            data: { 
              fileId: string; 
              caseId: string; 
              status: ProcessingStatus;
              progress: number;
              error?: string | null;
            } 
          };
          
          if (statusEvent.data.caseId === caseId) {
            // Update specific file or invalidate files list
            queryClient.invalidateQueries({ queryKey: ['files', 'case', caseId] });
            // Also invalidate specific file details if viewing
            queryClient.invalidateQueries({
              queryKey: ['files', 'detail', caseId, statusEvent.data.fileId],
            });

            // Show toast when file processing is finished
            if (statusEvent.data.status === ProcessingStatus.FINISHED) {
              // Try to get file name from cache first
              const filesCache = queryClient.getQueryData<FileList[]>(['files', 'case', caseId]);
              let fileName: string | undefined;
              
              if (filesCache) {
                const file = filesCache.find(f => f.id === statusEvent.data.fileId);
                fileName = file?.name;
              }
              
              // If not in cache, fetch it
              if (!fileName) {
                try {
                  const file = await getFileById(caseId, statusEvent.data.fileId);
                  fileName = file.name;
                } catch (error) {
                  console.error('[useCaseWebSocket] Error fetching file name:', error);
                  fileName = 'File';
                }
              }
              
              toast.success(`File "${fileName}" has been processed successfully!`, {
                duration: 4000,
                icon: '✅',
              });
            } else if (statusEvent.data.status === ProcessingStatus.ERROR) {
              // Show error toast if processing failed
              const filesCache = queryClient.getQueryData<FileList[]>(['files', 'case', caseId]);
              let fileName: string | undefined;
              
              if (filesCache) {
                const file = filesCache.find(f => f.id === statusEvent.data.fileId);
                fileName = file?.name;
              }
              
              if (!fileName) {
                try {
                  const file = await getFileById(caseId, statusEvent.data.fileId);
                  fileName = file.name;
                } catch (error) {
                  console.error('[useCaseWebSocket] Error fetching file name:', error);
                  fileName = 'File';
                }
              }
              
              const errorMessage = statusEvent.data.error || 'Unknown error';
              toast.error(`Failed to process file "${fileName}": ${errorMessage}`, {
                duration: 5000,
                icon: '❌',
              });
            }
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

