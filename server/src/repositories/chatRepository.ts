import { PrismaClient } from '../../generated/prisma/client';
import { Chat } from '../entities/chat';

const prisma = new PrismaClient();

export class ChatRepository {
  async findById(id: string): Promise<Chat | null> {
    return prisma.chat.findUnique({ where: { id } });
  }

  async findAllByCase(caseId: string): Promise<Chat[]> {
    return prisma.chat.findMany({ where: { caseId } });
  }

  async create(data: Omit<Chat, 'id' | 'createdAt' | 'updatedAt'>): Promise<Chat> {
    return prisma.chat.create({ data });
  }
}
