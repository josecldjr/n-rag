import React, { useState, useEffect, useRef } from 'react';
import { useChatMessages, useSendChatMessage, useChatWebSocket } from '../hooks/chatHooks';
import { useAutoScroll } from '../hooks/useAutoScroll';
import { usePendingMessages } from '../hooks/usePendingMessages';
import { ChatHeader, ChatMessagesList, ChatMessageInput } from './chat';
import toast from 'react-hot-toast';

interface ChatProps {
  chatId: string;
  caseId: string;
}

const Chat: React.FC<ChatProps> = ({ chatId, caseId }) => {
  const [inputValue, setInputValue] = useState('');
  const [isProcessingResponse, setIsProcessingResponse] = useState(false);

  const { data: messages = [], isLoading, error } = useChatMessages(chatId);
  const sendMessageMutation = useSendChatMessage();
  const { isConnected } = useChatWebSocket(chatId, caseId);

  // Use custom hooks for auto-scroll and pending messages
  const { containerRef, messagesEndRef, scrollToBottom, enableAutoScroll, isNearBottom } = useAutoScroll();
  const { allMessages, addPendingMessage, markMessageAsSent, removePendingMessage } = usePendingMessages(chatId, messages);

  // Initial scroll to bottom when messages are first loaded or component mounts
  const hasScrolledInitialRef = useRef<string | null>(null);
  useEffect(() => {
    // Reset scroll flag when chatId changes
    if (hasScrolledInitialRef.current !== chatId) {
      hasScrolledInitialRef.current = null;
    }
    
    if (!isLoading && messages.length > 0 && hasScrolledInitialRef.current !== chatId) {
      // Small delay to ensure DOM is fully rendered
      setTimeout(() => {
        scrollToBottom(true);
        hasScrolledInitialRef.current = chatId;
      }, 150);
    }
  }, [isLoading, messages.length, scrollToBottom, chatId]);

  // Auto scroll when real messages change (from server/websocket)
  useEffect(() => {
    if (messages.length === 0) return;

    const lastMessage = messages[messages.length - 1];

    // Always scroll for user messages from server
    if (lastMessage?.role === 'user') {
      scrollToBottom(true);
    }
    // Only scroll for assistant messages if user is near bottom
    else if (lastMessage?.role === 'assistant') {
      if (isNearBottom()) {
        scrollToBottom(true);
      }
    }
  }, [messages, scrollToBottom, isNearBottom]);

  // Auto scroll when pending messages are added (user sends message)
  useEffect(() => {
    if (allMessages.length > 0) {
      const lastMessage = allMessages[allMessages.length - 1];
      // Always scroll for user messages (including pending ones)
      if (lastMessage?.role === 'user') {
        // Use a slightly longer delay to ensure DOM is fully updated
        setTimeout(() => scrollToBottom(true), 50);
      }
    }
  }, [allMessages, scrollToBottom]);

  // Auto scroll when processing indicator appears/disappears
  useEffect(() => {
    if (isProcessingResponse && isNearBottom()) {
      scrollToBottom(true);
    }
  }, [isProcessingResponse, scrollToBottom, isNearBottom]);

  // Reset processing state when assistant response arrives
  useEffect(() => {
    if (isProcessingResponse && messages.length > 0) {
      // Check if there's a new assistant message
      const lastMessage = messages[messages.length - 1];
      if (lastMessage && lastMessage.role === 'assistant') {
        setIsProcessingResponse(false);
      }
    }
  }, [messages, isProcessingResponse]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || sendMessageMutation.isPending) return;

    const content = inputValue.trim();
    setInputValue('');

    // Enable auto scroll when sending message
    enableAutoScroll();

    // Add pending message
    const tempId = addPendingMessage(content);

    try {
      // Mark as processing response once user message is sent
      setIsProcessingResponse(true);
      await sendMessageMutation.mutateAsync({ chatId, content });
      // Mark message as sent
      markMessageAsSent(tempId);
    } catch (error) {
      setIsProcessingResponse(false);
      toast.error('Error sending message. Please try again.');
      // Remove pending message on error
      removePendingMessage(tempId);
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
    <div className="flex flex-col h-[calc(100vh-25rem)] bg-white border border-gray-200 rounded-lg shadow-sm">
      <ChatHeader isConnected={isConnected} />

      <ChatMessagesList
        messages={allMessages}
        isLoading={isLoading}
        isProcessingResponse={isProcessingResponse}
        containerRef={containerRef}
        messagesEndRef={messagesEndRef}
      />

      <ChatMessageInput
        value={inputValue}
        onChange={setInputValue}
        onSubmit={handleSend}
        isDisabled={sendMessageMutation.isPending}
      />
    </div>
  );
};

export default Chat;

