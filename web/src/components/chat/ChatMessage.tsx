import React from 'react';
import ReactMarkdown from 'react-markdown';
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

  const isUserMessage = message.role === 'user';
  const textColorClass = isUserMessage ? 'text-white' : 'text-gray-800';
  const codeBgClass = isUserMessage ? 'bg-white bg-opacity-20' : 'bg-black bg-opacity-10';
  const borderColorClass = isUserMessage ? 'border-white border-opacity-50' : 'border-gray-400 border-opacity-50';

  return (
    <div className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`w-[80%] px-4 py-2 rounded-lg relative ${
          message.role === 'user'
            ? 'bg-blue-500 text-white'
            : 'bg-gray-100 text-gray-800'
        }`}
      >
        <div className={`text-sm prose prose-sm max-w-none ${textColorClass}`}>
          <ReactMarkdown
            components={{
              p: ({ children }) => <p className={`mb-2 last:mb-0 ${textColorClass}`}>{children}</p>,
              h1: ({ children }) => <h1 className={`text-lg font-bold mb-2 mt-2 ${textColorClass}`}>{children}</h1>,
              h2: ({ children }) => <h2 className={`text-base font-bold mb-2 mt-2 ${textColorClass}`}>{children}</h2>,
              h3: ({ children }) => <h3 className={`text-sm font-bold mb-1 mt-1 ${textColorClass}`}>{children}</h3>,
              ul: ({ children }) => <ul className={`list-disc list-inside mb-2 space-y-1 ${textColorClass}`}>{children}</ul>,
              ol: ({ children }) => <ol className={`list-decimal list-inside mb-2 space-y-1 ${textColorClass}`}>{children}</ol>,
              li: ({ children }) => <li className={`ml-2 ${textColorClass}`}>{children}</li>,
              code: ({ children, className }) => {
                const isInline = !className;
                return isInline ? (
                  <code className={`${codeBgClass} px-1 py-0.5 rounded text-xs font-mono ${textColorClass}`}>{children}</code>
                ) : (
                  <code className={`block ${codeBgClass} p-2 rounded text-xs font-mono overflow-x-auto ${textColorClass}`}>{children}</code>
                );
              },
              pre: ({ children }) => <pre className={`mb-2 ${textColorClass}`}>{children}</pre>,
              blockquote: ({ children }) => <blockquote className={`${borderColorClass} border-l-4 pl-4 italic mb-2 ${textColorClass}`}>{children}</blockquote>,
              a: ({ children, href }) => (
                <a href={href} className={`underline hover:no-underline ${isUserMessage ? 'text-blue-100' : 'text-blue-600'}`} target="_blank" rel="noopener noreferrer">
                  {children}
                </a>
              ),
              strong: ({ children }) => <strong className={`font-bold ${textColorClass}`}>{children}</strong>,
              em: ({ children }) => <em className={`italic ${textColorClass}`}>{children}</em>,
            }}
          >
            {message.content}
          </ReactMarkdown>
        </div>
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
