import { injectable, inject } from 'inversify';
import { TYPES } from '../container/types';
import { Case } from '../entities/case';
import { File } from '../entities/file';
import { ProcessingStatus } from '../entities/file';
import {
  EventType,
  CaseEvent,
  FileCreatedEvent,
  FileProcessingStatusChangedEvent,
  FileDeletedEvent,
  ChatMessageCreatedEvent,
  ChatMessageErrorEvent,
} from './websocket/eventTypes';
import { RedisPubSub } from './websocket/redisPubSub';

@injectable()
export class EventEmitterService {
  constructor(
    @inject(TYPES.RedisPubSub)
    private readonly redisPubSub: RedisPubSub,
  ) {}

  /**
   * Emit a case created event
   */
  emitCaseCreated(caseData: Case): void {
    const event: CaseEvent = {
      type: EventType.CASE_CREATED,
      data: caseData,
    };
    this.redisPubSub.publish(event);
  }

  /**
   * Emit a case updated event
   */
  emitCaseUpdated(caseData: Case): void {
    const event: CaseEvent = {
      type: EventType.CASE_UPDATED,
      data: caseData,
    };
    this.redisPubSub.publish(event);
  }

  /**
   * Emit a case deleted event
   */
  emitCaseDeleted(caseData: Case): void {
    const event: CaseEvent = {
      type: EventType.CASE_DELETED,
      data: caseData,
    };
    this.redisPubSub.publish(event);
  }

  /**
   * Emit a file created event
   */
  emitFileCreated(fileData: File): void {
    const event: FileCreatedEvent = {
      type: EventType.FILE_CREATED,
      data: fileData,
    };
    this.redisPubSub.publish(event);
  }

  /**
   * Emit a file processing status changed event
   */
  emitFileProcessingStatusChanged(
    fileId: string,
    caseId: string,
    status: ProcessingStatus,
    progress: number,
    error?: string | null,
  ): void {
    const event: FileProcessingStatusChangedEvent = {
      type: EventType.FILE_PROCESSING_STATUS_CHANGED,
      data: {
        fileId,
        caseId,
        status,
        progress,
        ...(error !== undefined && { error }),
      },
    };
    this.redisPubSub.publish(event);
  }

  /**
   * Emit a file deleted event
   */
  emitFileDeleted(fileId: string, caseId: string): void {
    const event: FileDeletedEvent = {
      type: EventType.FILE_DELETED,
      data: {
        fileId,
        caseId,
      },
    };
    this.redisPubSub.publish(event);
  }

  /**
   * Emit a chat message created event
   */
  emitChatMessageCreated(
    chatId: string,
    caseId: string,
    messageId: string,
    role: string,
    content: string,
    createdAt: string,
  ): void {
    const event: ChatMessageCreatedEvent = {
      type: EventType.CHAT_MESSAGE_CREATED,
      data: {
        chatId,
        caseId,
        messageId,
        role,
        content,
        createdAt,
      },
    };
    this.redisPubSub.publish(event);
  }

  /**
   * Emit a chat message error event
   */
  emitChatMessageError(
    chatId: string,
    caseId: string,
    messageId: string,
    role: string,
    error: string,
  ): void {
    const event: ChatMessageErrorEvent = {
      type: EventType.CHAT_MESSAGE_ERROR,
      data: {
        chatId,
        caseId,
        messageId,
        role,
        error,
      },
    };
    this.redisPubSub.publish(event);
  }
}

