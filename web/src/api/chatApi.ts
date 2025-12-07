import { Chat, ChatMessage, SendChatMessageResponse } from '../types/Chat';

// Base API URL, use environment variable if available
const BASE_URL = process.env.REACT_APP_API_URL ?? 'http://localhost:3001';

// Utility function to handle errors
async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    // Disable cache to avoid 304 Not Modified responses
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-cache',
    },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`Request error: ${response.status}`);
  }

  return (await response.json()) as T;
}

export async function getChatsByCase(caseId: string): Promise<Chat[]> {
  return request<Chat[]>(`/chats/cases/${caseId}`);
}

export async function getChatMessages(chatId: string): Promise<ChatMessage[]> {
  return request<ChatMessage[]>(`/chats/${chatId}/messages`);
}

export async function sendChatMessage(
  chatId: string,
  content: string,
): Promise<SendChatMessageResponse> {
  return request<SendChatMessageResponse>(`/chats/${chatId}/messages`, {
    method: 'POST',
    body: JSON.stringify({ content }),
  });
}

