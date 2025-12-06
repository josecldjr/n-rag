import { PrismaClient } from '../../generated/prisma/client';
import { ChatMessage } from '../entities/chatMessage';

const prisma = new PrismaClient();

export class ChatMessageRepository {
  async findById(id: string): Promise<ChatMessage | null> {
    return prisma.chatMessage.findUnique({ where: { id } });
  }

  async findAllByChat(chatId: string): Promise<ChatMessage[]> {
    return prisma.chatMessage.findMany({ where: { chatId } });
  }

  async create(data: Omit<ChatMessage, 'id' | 'createdAt' | 'updatedAt'>): Promise<ChatMessage> {
    return prisma.chatMessage.create({ data });
  }
}
