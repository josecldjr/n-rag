import { io, Socket } from 'socket.io-client';
import { WebSocketEvent, ClientMessage } from '../types/websocket';

export class WebSocketClient {
  private socket: Socket | null = null;
  private eventListeners: Map<string, Set<(event: WebSocketEvent) => void>> = new Map();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private subscribedCases: Set<string> = new Set();

  constructor(private serverUrl: string) {}

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.socket?.connected) {
        resolve();
        return;
      }

      this.socket = io(this.serverUrl, {
        transports: ['websocket', 'polling'],
        timeout: 5000,
        reconnection: true,
        reconnectionAttempts: this.maxReconnectAttempts,
        reconnectionDelay: this.reconnectDelay,
      });

      this.socket.on('connect', () => {
        console.log('[WebSocket] Connected');
        this.reconnectAttempts = 0;
        
        // Resubscribe to all previously subscribed cases
        this.subscribedCases.forEach(caseId => {
          this.subscribeToCase(caseId);
        });
        
        resolve();
      });

      this.socket.on('disconnect', (reason) => {
        console.log('[WebSocket] Disconnected:', reason);
      });

      this.socket.on('connect_error', (error) => {
        console.error('[WebSocket] Connection error:', error);
        this.reconnectAttempts++;
        if (this.reconnectAttempts >= this.maxReconnectAttempts) {
          reject(error);
        }
      });

      this.socket.on('event', (event: WebSocketEvent) => {
        this.handleEvent(event);
      });
    });
  }

  private handleEvent(event: WebSocketEvent): void {
    // Notify listeners for specific event type
    const listeners = this.eventListeners.get(event.type);
    if (listeners) {
      listeners.forEach(listener => listener(event));
    }

    // Also notify global listeners (wildcard)
    const globalListeners = this.eventListeners.get('*');
    if (globalListeners) {
      globalListeners.forEach(listener => listener(event));
    }
  }

  subscribeToCase(caseId: string): void {
    if (!this.socket?.connected) {
      console.warn('[WebSocket] Cannot subscribe: not connected');
      // Store for later when connection is established
      this.subscribedCases.add(caseId);
      return;
    }

    // Avoid duplicate subscriptions
    if (this.subscribedCases.has(caseId)) {
      return;
    }

    const message: ClientMessage = {
      type: 'subscribe',
      caseId,
    };

    this.socket.emit('message', message);
    this.subscribedCases.add(caseId);
    console.log(`[WebSocket] Subscribed to case: ${caseId}`);
  }

  unsubscribeFromCase(caseId: string): void {
    if (!this.socket?.connected) {
      this.subscribedCases.delete(caseId);
      return;
    }

    const message: ClientMessage = {
      type: 'unsubscribe',
      caseId,
    };

    this.socket.emit('message', message);
    this.subscribedCases.delete(caseId);
    console.log(`[WebSocket] Unsubscribed from case: ${caseId}`);
  }

  onEvent(eventType: string, listener: (event: WebSocketEvent) => void): () => void {
    if (!this.eventListeners.has(eventType)) {
      this.eventListeners.set(eventType, new Set());
    }

    this.eventListeners.get(eventType)!.add(listener);

    // Return unsubscribe function
    return () => {
      const listeners = this.eventListeners.get(eventType);
      if (listeners) {
        listeners.delete(listener);
        if (listeners.size === 0) {
          this.eventListeners.delete(eventType);
        }
      }
    };
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.eventListeners.clear();
      this.subscribedCases.clear();
      console.log('[WebSocket] Disconnected');
    }
  }

  isConnected(): boolean {
    return this.socket?.connected ?? false;
  }
}

// Singleton instance
let websocketClientInstance: WebSocketClient | null = null;

export function getWebSocketClient(): WebSocketClient {
  if (!websocketClientInstance) {
    // Derive WebSocket URL from API URL or use default
    const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:3001';
    const wsUrl = apiUrl.replace('/api', '').replace(/\/$/, '');
    websocketClientInstance = new WebSocketClient(wsUrl);
  }
  return websocketClientInstance;
}

