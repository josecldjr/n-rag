import { injectable, inject } from 'inversify';
import { PrismaClient } from '../../generated/prisma/client';
import { Chat } from '../entities/chat';
import { TYPES } from '../container/types';

@injectable()
export class ChatRepository {
  constructor(
    @inject(TYPES.PrismaClient)
    private readonly prisma: PrismaClient,
  ) {}

  async findById(id: string): Promise<Chat | null> {
    return this.prisma.chat.findUnique({ where: { id } });
  }

  async findAllByCase(caseId: string): Promise<Chat[]> {
    return this.prisma.chat.findMany({ where: { caseId } });
  }

  async create(data: Omit<Chat, 'id' | 'createdAt' | 'updatedAt'>): Promise<Chat> {
    return this.prisma.chat.create({ data });
  }
}
