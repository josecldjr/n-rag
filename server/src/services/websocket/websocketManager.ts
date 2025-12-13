import { Server as SocketIOServer, Socket } from 'socket.io';
import { WebSocketEvent, ClientMessage } from './eventTypes';

export class WebSocketManager {
  private io: SocketIOServer;
  private rooms: Map<string, Set<string>> = new Map(); // caseId -> Set of socketIds

  constructor(io: SocketIOServer) {
    this.io = io;
    this.setupConnectionHandlers();
  }

  private setupConnectionHandlers(): void {
    this.io.on('connection', (socket: Socket) => {
      console.log(`[WebSocket] Client connected: ${socket.id}`);

      // Handle client messages
      socket.on('message', (message: ClientMessage) => {
        this.handleClientMessage(socket, message);
      });

      // Handle disconnection
      socket.on('disconnect', () => {
        this.handleDisconnection(socket);
      });

      // Handle errors
      socket.on('error', (error) => {
        console.error(`[WebSocket] Socket error for ${socket.id}:`, error);
      });
    });
  }

  private handleClientMessage(socket: Socket, message: ClientMessage): void {
    try {
      if (message.type === 'subscribe') {
        this.joinRoom(socket, message.caseId);
      } else if (message.type === 'unsubscribe') {
        this.leaveRoom(socket, message.caseId);
      } else {
        console.warn(`[WebSocket] Unknown message type: ${message.type}`);
      }
    } catch (error) {
      console.error(`[WebSocket] Error handling client message:`, error);
    }
  }

  private handleDisconnection(socket: Socket): void {
    console.log(`[WebSocket] Client disconnected: ${socket.id}`);
    
    // Remove socket from all rooms
    this.rooms.forEach((socketIds, caseId) => {
      if (socketIds.has(socket.id)) {
        socketIds.delete(socket.id);
        if (socketIds.size === 0) {
          this.rooms.delete(caseId);
        }
      }
    });
  }

  /**
   * Join a room (subscribe to case events)
   */
  joinRoom(socket: Socket, caseId: string): void {
    socket.join(`case:${caseId}`);
    
    if (!this.rooms.has(caseId)) {
      this.rooms.set(caseId, new Set());
    }
    this.rooms.get(caseId)!.add(socket.id);
    
    console.log(`[WebSocket] Socket ${socket.id} joined room case:${caseId}`);
  }

  /**
   * Leave a room (unsubscribe from case events)
   */
  leaveRoom(socket: Socket, caseId: string): void {
    socket.leave(`case:${caseId}`);
    
    const socketIds = this.rooms.get(caseId);
    if (socketIds) {
      socketIds.delete(socket.id);
      if (socketIds.size === 0) {
        this.rooms.delete(caseId);
      }
    }
    
    console.log(`[WebSocket] Socket ${socket.id} left room case:${caseId}`);
  }

  /**
   * Broadcast event to all sockets in a case room
   */
  broadcastToCase(caseId: string, event: WebSocketEvent): void {
    this.io.to(`case:${caseId}`).emit('event', event);
    console.log(`[WebSocket] Broadcasted ${event.type} to case:${caseId}`);
  }

  /**
   * Broadcast event to all connected clients
   */
  broadcastToAll(event: WebSocketEvent): void {
    this.io.emit('event', event);
    console.log(`[WebSocket] Broadcasted ${event.type} to all clients`);
  }

  /**
   * Get number of active connections
   */
  getConnectionCount(): number {
    return this.io.sockets.sockets.size;
  }

  /**
   * Get number of rooms
   */
  getRoomCount(): number {
    return this.rooms.size;
  }
}

