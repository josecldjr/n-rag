import { injectable, inject } from 'inversify';
import { PrismaClient } from '../../generated/prisma/client';
import { Case } from '../entities/case';
import { TYPES } from '../container/types';

@injectable()
export class CaseRepository {
  constructor(
    @inject(TYPES.PrismaClient)
    private readonly prisma: PrismaClient,
  ) {}

  async findById(id: string): Promise<Case | null> {
    return this.prisma.case.findUnique({ where: { id } });
  }

  async findAll(): Promise<Case[]> {
    return this.prisma.case.findMany();
  }

  async create(data: Omit<Case, 'id' | 'createdAt' | 'updatedAt'>): Promise<Case> {
    return this.prisma.case.create({ data });
  }

  async update(id: string, data: Partial<Pick<Case, 'name'>>): Promise<Case> {
    return this.prisma.case.update({
      where: { id },
      data,
    });
  }

  async delete(id: string): Promise<Case> {
    return this.prisma.case.delete({ where: { id } });
  }
}
