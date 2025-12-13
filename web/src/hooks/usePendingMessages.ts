import { useState, useEffect, useMemo } from 'react';
import { ChatMessage } from '../types/Chat';

export interface PendingMessage {
  id: string;
  content: string;
  timestamp: Date;
  status: 'sending' | 'sent';
}

export function usePendingMessages(chatId: string, realMessages: ChatMessage[] = []) {
  const [pendingMessages, setPendingMessages] = useState<PendingMessage[]>([]);

  // Combine real messages with pending messages
  const allMessages = useMemo(() => {
    const realMessagesExtended = realMessages.map(msg => ({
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

    return [...realMessagesExtended, ...pendingMsgs].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
  }, [realMessages, pendingMessages, chatId]);

  // Clean up pending messages when real messages arrive
  useEffect(() => {
    if (realMessages.length > 0 && pendingMessages.length > 0) {
      setPendingMessages(prev =>
        prev.filter(pending => {
          return !realMessages.some(realMsg =>
            realMsg.content === pending.content &&
            Math.abs(new Date(realMsg.createdAt).getTime() - pending.timestamp.getTime()) < 5000 // 5 second window
          );
        })
      );
    }
  }, [realMessages, pendingMessages]);

  const addPendingMessage = (content: string) => {
    const tempId = `temp-${Date.now()}`;
    const pendingMessage: PendingMessage = {
      id: tempId,
      content,
      timestamp: new Date(),
      status: 'sending'
    };

    setPendingMessages(prev => [...prev, pendingMessage]);
    return tempId;
  };

  const markMessageAsSent = (tempId: string) => {
    setPendingMessages(prev =>
      prev.map(msg => msg.id === tempId ? { ...msg, status: 'sent' } : msg)
    );
  };

  const removePendingMessage = (tempId: string) => {
    setPendingMessages(prev => prev.filter(msg => msg.id !== tempId));
  };

  return {
    allMessages,
    addPendingMessage,
    markMessageAsSent,
    removePendingMessage,
  };
}
