import { Server as HTTPServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { WebSocketManager } from './websocketManager';
import { RedisPubSub } from './redisPubSub';
import { WebSocketEvent } from './eventTypes';

export class WebSocketService {
  private io: SocketIOServer;
  private manager: WebSocketManager;
  private redisPubSub: RedisPubSub;

  constructor(httpServer: HTTPServer, corsOrigin: string, redisPubSub: RedisPubSub) {
    // Initialize Socket.IO server
    this.io = new SocketIOServer(httpServer, {
      cors: {
        origin: corsOrigin,
        methods: ['GET', 'POST'],
        credentials: true,
      },
      transports: ['websocket', 'polling'],
    });

    // Initialize WebSocket manager
    this.manager = new WebSocketManager(this.io);

    // Use provided Redis Pub/Sub instance
    this.redisPubSub = redisPubSub;

    // Setup Redis event handlers
    this.setupRedisHandlers();

    console.log('[WebSocket] WebSocket service initialized');
  }

  private setupRedisHandlers(): void {
    // Handle case events
    this.redisPubSub.onEvent('case:events', (event: WebSocketEvent) => {
      if (event.type.startsWith('case:')) {
        const caseEvent = event as { data: { id: string } };
        const caseId = caseEvent.data.id;
        this.manager.broadcastToCase(caseId, event);
      }
    });

    // Handle file events
    this.redisPubSub.onEvent('file:events', (event: WebSocketEvent) => {
      if (event.type.startsWith('file:')) {
        let caseId: string;
        
        if (event.type === 'file:created' || event.type === 'file:deleted') {
          const fileEvent = event as { data: { caseId: string } };
          caseId = fileEvent.data.caseId;
        } else if (event.type === 'file:processing_status_changed') {
          const statusEvent = event as { data: { caseId: string } };
          caseId = statusEvent.data.caseId;
        } else {
          return;
        }
        
        this.manager.broadcastToCase(caseId, event);
      }
    });

    // Handle chat events
    this.redisPubSub.onEvent('chat:events', (event: WebSocketEvent) => {
      console.log(`[WebSocketService] Received chat event: ${event.type}`);
      if (event.type.startsWith('chat:')) {
        const chatEvent = event as { data: { caseId: string } };
        const caseId = chatEvent.data.caseId;
        console.log(`[WebSocketService] Broadcasting ${event.type} to case ${caseId}`);
        this.manager.broadcastToCase(caseId, event);
      }
    });
  }

  /**
   * Get Redis Pub/Sub instance for publishing events
   */
  getRedisPubSub(): RedisPubSub {
    return this.redisPubSub;
  }

  /**
   * Get WebSocket manager instance
   */
  getManager(): WebSocketManager {
    return this.manager;
  }

  /**
   * Cleanup resources
   */
  async disconnect(): Promise<void> {
    // Note: Don't disconnect RedisPubSub here as it's shared via container
    this.io.close();
    console.log('[WebSocket] WebSocket service disconnected');
  }
}

