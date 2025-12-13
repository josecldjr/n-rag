import { Case } from '../../entities/case';
import { File } from '../../entities/file';
import { ProcessingStatus } from '../../entities/file';

export enum EventType {
  // Case events
  CASE_CREATED = 'case:created',
  CASE_UPDATED = 'case:updated',
  CASE_DELETED = 'case:deleted',
  
  // File events
  FILE_CREATED = 'file:created',
  FILE_PROCESSING_STATUS_CHANGED = 'file:processing_status_changed',
  FILE_DELETED = 'file:deleted',
  
  // Chat events
  CHAT_MESSAGE_CREATED = 'chat:message_created',
  CHAT_MESSAGE_ERROR = 'chat:message_error',
}

export interface CaseEvent {
  type: EventType.CASE_CREATED | EventType.CASE_UPDATED | EventType.CASE_DELETED;
  data: Case;
}

export interface FileCreatedEvent {
  type: EventType.FILE_CREATED;
  data: File;
}

export interface FileProcessingStatusChangedEvent {
  type: EventType.FILE_PROCESSING_STATUS_CHANGED;
  data: {
    fileId: string;
    caseId: string;
    status: ProcessingStatus;
    progress: number;
    error?: string | null;
  };
}

export interface FileDeletedEvent {
  type: EventType.FILE_DELETED;
  data: {
    fileId: string;
    caseId: string;
  };
}

export interface ChatMessageCreatedEvent {
  type: EventType.CHAT_MESSAGE_CREATED;
  data: {
    chatId: string;
    caseId: string;
    messageId: string;
    role: string;
    content: string;
    createdAt: string;
  };
}

export interface ChatMessageErrorEvent {
  type: EventType.CHAT_MESSAGE_ERROR;
  data: {
    chatId: string;
    caseId: string;
    messageId: string;
    role: string;
    error: string;
  };
}

export type WebSocketEvent =
  | CaseEvent
  | FileCreatedEvent
  | FileProcessingStatusChangedEvent
  | FileDeletedEvent
  | ChatMessageCreatedEvent
  | ChatMessageErrorEvent;

export interface ClientMessage {
  type: 'subscribe' | 'unsubscribe';
  caseId: string;
}

