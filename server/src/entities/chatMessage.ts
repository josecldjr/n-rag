export interface ChatMessage {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  chatId: string;
  role: string;
  content: string;
}
