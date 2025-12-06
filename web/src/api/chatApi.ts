import { Chat, ChatMessage, SendChatMessageResponse } from '../types/Chat';

// URL base da API, usar variável de ambiente se disponível
const BASE_URL = process.env.REACT_APP_API_URL ?? 'http://localhost:3001';

// Função utilitária para lidar com erros
async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    // Desabilita cache para evitar respostas 304 Not Modified
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-cache',
    },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`Erro na requisição: ${response.status}`);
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

