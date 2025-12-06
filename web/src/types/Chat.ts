export interface Chat {
  id: string;
  createdAt: string;
  updatedAt: string;
  caseId: string;
}

export interface ChatMessage {
  id: string;
  createdAt: string;
  updatedAt: string;
  chatId: string;
  role: 'user' | 'assistant';
  content: string;
}

export interface SendChatMessageResponse {
  userMessage: ChatMessage;
  assistantMessage: ChatMessage;
}

