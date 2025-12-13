import Redis from 'ioredis';
import { createRedisConnection } from '../../config/redis';
import { WebSocketEvent } from './eventTypes';

export class RedisPubSub {
  private publisher: Redis;
  private subscriber: Redis;
  private eventHandlers: Map<string, (event: WebSocketEvent) => void> = new Map();

  constructor() {
    // Create separate Redis connections for pub/sub
    // Redis requires separate connections for publishing and subscribing
    this.publisher = createRedisConnection();
    this.subscriber = createRedisConnection();

    this.setupSubscriber();
  }

  private setupSubscriber(): void {
    // Subscribe to all event channels
    this.subscriber.subscribe('case:events', 'file:events', 'chat:events');

    // Handle incoming messages from Redis
    this.subscriber.on('message', (channel: string, message: string) => {
      try {
        const event: WebSocketEvent = JSON.parse(message);
        const handler = this.eventHandlers.get(channel);
        if (handler) {
          handler(event);
        }
      } catch (error) {
        console.error(`[RedisPubSub] Error parsing message from channel ${channel}:`, error);
      }
    });

    this.subscriber.on('error', (error) => {
      console.error('[RedisPubSub] Subscriber error:', error);
    });
  }

  /**
   * Publish an event to Redis
   */
  publish(event: WebSocketEvent): void {
    let channel: string;
    
    // Determine channel based on event type
    if (event.type.startsWith('case:')) {
      channel = 'case:events';
    } else if (event.type.startsWith('file:')) {
      channel = 'file:events';
    } else if (event.type.startsWith('chat:')) {
      channel = 'chat:events';
    } else {
      console.warn(`[RedisPubSub] Unknown event type: ${event.type}`);
      return;
    }

    try {
      const eventString = JSON.stringify(event);
      console.log(`[RedisPubSub] Publishing event ${event.type} to channel ${channel}`);
      this.publisher.publish(channel, eventString);
      console.log(`[RedisPubSub] Event ${event.type} published successfully`);
    } catch (error) {
      console.error(`[RedisPubSub] Error publishing event to ${channel}:`, error);
      if (error instanceof Error) {
        console.error(`[RedisPubSub] Error stack:`, error.stack);
      }
    }
  }

  /**
   * Register a handler for events from a specific channel
   */
  onEvent(channel: string, handler: (event: WebSocketEvent) => void): void {
    this.eventHandlers.set(channel, handler);
  }

  /**
   * Cleanup connections
   */
  async disconnect(): Promise<void> {
    await this.subscriber.unsubscribe();
    await this.subscriber.quit();
    await this.publisher.quit();
  }
}

