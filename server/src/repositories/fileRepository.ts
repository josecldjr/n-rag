import { injectable, inject } from 'inversify';
import { PrismaClient } from '../../generated/prisma/client';
import { File } from '../entities/file';
import { TYPES } from '../container/types';

@injectable()
export class FileRepository {
  constructor(
    @inject(TYPES.PrismaClient)
    private readonly prisma: PrismaClient,
  ) {}

  async findById(id: string): Promise<File | null> {
    return this.prisma.file.findUnique({ where: { id } });
  }

  async findAllByCase(caseId: string): Promise<File[]> {
    return this.prisma.file.findMany({ where: { caseId } });
  }

  async create(data: Omit<File, 'id' | 'createdAt' | 'updatedAt'>): Promise<File> {
    return this.prisma.file.create({ data });
  }

  async delete(id: string): Promise<File> {
    return this.prisma.file.delete({ where: { id } });
  }
}

