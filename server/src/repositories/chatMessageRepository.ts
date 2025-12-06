import { injectable, inject } from 'inversify';
import { PrismaClient } from '../../generated/prisma/client';
import { ChatMessage } from '../entities/chatMessage';
import { TYPES } from '../container/types';

@injectable()
export class ChatMessageRepository {
  constructor(
    @inject(TYPES.PrismaClient)
    private readonly prisma: PrismaClient,
  ) {}

  async findById(id: string): Promise<ChatMessage | null> {
    return this.prisma.chatMessage.findUnique({ where: { id } });
  }

  async findAllByChat(chatId: string): Promise<ChatMessage[]> {
    return this.prisma.chatMessage.findMany({
      where: { chatId },
      orderBy: { createdAt: 'asc' },
    });
  }

  async create(data: Omit<ChatMessage, 'id' | 'createdAt' | 'updatedAt'>): Promise<ChatMessage> {
    return this.prisma.chatMessage.create({ data });
  }
}
