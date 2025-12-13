import React from 'react';
import { ChatMessage as ChatMessageType } from '../../types/Chat';
import { LoadingIcon, CheckIcon } from '../ui';

interface ExtendedChatMessage extends ChatMessageType {
  isPending?: boolean;
  status?: 'sending' | 'sent';
}

interface ChatMessageProps {
  message: ExtendedChatMessage;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg relative ${
          message.role === 'user'
            ? 'bg-blue-500 text-white'
            : 'bg-gray-100 text-gray-800'
        }`}
      >
        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
        <div className={`flex items-center justify-between mt-1 ${
          message.role === 'user' ? 'text-blue-100' : 'text-gray-500'
        }`}>
          <p className="text-xs">
            {formatTime(message.createdAt)}
          </p>
          {message.isPending && message.role === 'user' && (
            <div className="flex items-center pl-2">
              {message.status === 'sending' ? (
                <LoadingIcon className="text-blue-200" />
              ) : (
                <CheckIcon className="text-blue-200" />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
