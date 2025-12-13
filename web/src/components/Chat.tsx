import React, { useState, useEffect, useRef } from 'react';
import { useChatMessages, useSendChatMessage, useChatWebSocket } from '../hooks/chatHooks';
import toast from 'react-hot-toast';

// Icon components
const LoadingIcon: React.FC<{ className?: string }> = ({ className = "" }) => (
  <svg className={`animate-spin h-3 w-3 ${className}`} fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
    <path className="opacity-75" fill="currentColor" d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
  </svg>
);

const CheckIcon: React.FC<{ className?: string }> = ({ className = "" }) => (
  <svg className={`h-3 w-3 ${className}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
  </svg>
);

interface PendingMessage {
  id: string;
  content: string;
  timestamp: Date;
  status: 'sending' | 'sent';
}

interface ChatProps {
  chatId: string;
  caseId: string;
}

const Chat: React.FC<ChatProps> = ({ chatId, caseId }) => {
  const [inputValue, setInputValue] = useState('');
  const [pendingMessages, setPendingMessages] = useState<PendingMessage[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const shouldAutoScrollRef = useRef(true);

  const { data: messages = [], isLoading, error } = useChatMessages(chatId);
  const sendMessageMutation = useSendChatMessage();
  const { isConnected } = useChatWebSocket(chatId, caseId);

  // Combine real messages with pending messages
  const allMessages = React.useMemo(() => {
    const realMessages = messages.map(msg => ({
      ...msg,
      isPending: false,
      status: 'sent' as const
    }));

    const pendingMsgs = pendingMessages.map(msg => ({
      id: msg.id,
      chatId,
      role: 'user' as const,
      content: msg.content,
      createdAt: msg.timestamp.toISOString(),
      updatedAt: msg.timestamp.toISOString(),
      isPending: true,
      status: msg.status
    }));

    return [...realMessages, ...pendingMsgs].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
  }, [messages, pendingMessages, chatId]);

  // Auto scroll to last message
  const scrollToBottom = (force = false) => {
    if (!force && !shouldAutoScrollRef.current) return;

    // Use setTimeout to ensure DOM is updated before scrolling
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  // Auto scroll when messages change
  useEffect(() => {
    scrollToBottom();
  }, [allMessages]);

  // Clean up pending messages when real messages arrive
  useEffect(() => {
    if (messages.length > 0 && pendingMessages.length > 0) {
      // Remove pending messages that have been replaced by real messages
      setPendingMessages(prev =>
        prev.filter(pending => {
          return !messages.some(realMsg =>
            realMsg.content === pending.content &&
            Math.abs(new Date(realMsg.createdAt).getTime() - pending.timestamp.getTime()) < 5000 // 5 second window
          );
        })
      );
    }
  }, [messages, pendingMessages]);

  // Auto scroll when typing indicator appears/disappears
  useEffect(() => {
    scrollToBottom();
  }, [sendMessageMutation.isPending]);

  // Handle manual scroll to detect if user scrolled up
  const handleScroll = () => {
    if (!messagesContainerRef.current) return;

    const container = messagesContainerRef.current;
    const isNearBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 100;
    shouldAutoScrollRef.current = isNearBottom;
  };

  // Add scroll listener to detect manual scrolling
  useEffect(() => {
    const container = messagesContainerRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll);
      return () => container.removeEventListener('scroll', handleScroll);
    }
  }, []);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || sendMessageMutation.isPending) return;

    const content = inputValue.trim();
    setInputValue('');

    // Enable auto scroll when sending message
    shouldAutoScrollRef.current = true;

    // Create temporary message ID and add to pending messages
    const tempId = `temp-${Date.now()}`;
    const pendingMessage: PendingMessage = {
      id: tempId,
      content,
      timestamp: new Date(),
      status: 'sending'
    };

    setPendingMessages(prev => [...prev, pendingMessage]);
    scrollToBottom(true);

    try {
      await sendMessageMutation.mutateAsync({ chatId, content });
      // Mark message as sent
      setPendingMessages(prev =>
        prev.map(msg => msg.id === tempId ? { ...msg, status: 'sent' } : msg)
      );
    } catch (error) {
      toast.error('Error sending message. Please try again.');
      // Remove pending message on error
      setPendingMessages(prev => prev.filter(msg => msg.id !== tempId));
      setInputValue(content); // Restore text on error
    }
  };

  if (error) {
    return (
      <div className="h-64 bg-red-50 flex items-center justify-center rounded border border-red-200">
        <span className="text-red-600">Error loading messages</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-96 bg-white border border-gray-200 rounded-lg shadow-sm">
      {/* Connection status indicator */}
      <div className="px-4 py-2 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
        <span className="text-sm text-gray-600">Real-time chat</span>
        <div className="flex items-center space-x-2">
          <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
          <span className="text-xs text-gray-500">{isConnected ? 'Connected' : 'Disconnected'}</span>
        </div>
      </div>

      {/* Messages area */}
      <div
        ref={messagesContainerRef}
        className="flex-1 overflow-y-auto p-4 space-y-4"
      >
        {isLoading && messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <span className="text-gray-500">Loading messages...</span>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <span className="text-gray-500">No messages yet. Start a conversation!</span>
          </div>
        ) : (
          allMessages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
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
                    {new Date(message.createdAt).toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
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
          ))
        )}
        {sendMessageMutation.isPending && (
          <div className="flex justify-start">
            <div className="bg-gray-100 text-gray-800 px-4 py-2 rounded-lg">
              <div className="flex items-center space-x-2">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
                <span className="text-sm text-gray-600">Assistant is typing...</span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message input */}
      <div className="border-t border-gray-200 p-4">
        <form onSubmit={handleSend} className="flex space-x-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Type your message..."
            disabled={sendMessageMutation.isPending}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
          />
          <button
            type="submit"
            disabled={!inputValue.trim() || sendMessageMutation.isPending}
            className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
};

export default Chat;

