import React from 'react';
import { ChatMessage } from './ChatMessage';
import { TypingDots } from '../ui';

interface ExtendedChatMessage {
  id: string;
  chatId: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  updatedAt: string;
  isPending?: boolean;
  status?: 'sending' | 'sent';
}

interface ChatMessagesListProps {
  messages: ExtendedChatMessage[];
  isLoading: boolean;
  isProcessingResponse: boolean;
  containerRef: React.RefObject<HTMLDivElement | null>;
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
}

export const ChatMessagesList: React.FC<ChatMessagesListProps> = ({
  messages,
  isLoading,
  isProcessingResponse,
  containerRef,
  messagesEndRef,
}) => {
  if (isLoading && messages.length === 0) {
    return (
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="flex items-center justify-center h-full">
          <span className="text-gray-500">Loading messages...</span>
        </div>
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="flex items-center justify-center h-full">
          <span className="text-gray-500">No messages yet. Start a conversation!</span>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="flex-1 overflow-y-auto p-4 space-y-4"
    >
      {messages.map((message) => (
        <ChatMessage key={message.id} message={message} />
      ))}
      {isProcessingResponse && (
        <div className="flex justify-start">
          <div className="bg-gray-100 text-gray-800 px-4 py-2 rounded-lg">
            <div className="flex items-center space-x-2">
              <TypingDots />
              <span className="text-sm text-gray-600">Processing...</span>
            </div>
          </div>
        </div>
      )}
      <div ref={messagesEndRef} />
    </div>
  );
};
