import { PrismaClient } from '../../generated/prisma/client';
import { Document } from '../entities/document';

const prisma = new PrismaClient();

export class DocumentRepository {
  async findById(id: string): Promise<Document | null> {
    return prisma.document.findUnique({ where: { id } });
  }

  async findAllByCase(caseId: string): Promise<Document[]> {
    return prisma.document.findMany({ where: { caseId } });
  }

  async create(data: Omit<Document, 'id' | 'createdAt' | 'updatedAt'>): Promise<Document> {
    return prisma.document.create({ data });
  }

  async delete(id: string): Promise<Document> {
    return prisma.document.delete({ where: { id } });
  }
}
