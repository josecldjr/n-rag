import { injectable, inject } from 'inversify';
import { PrismaClient, Prisma } from '../../generated/prisma/client';
import { File, FileMetadata, ProcessingData } from '../entities/file';
import { TYPES } from '../container/types';

@injectable()
export class FileRepository {
  constructor(
    @inject(TYPES.PrismaClient)
    private readonly prisma: PrismaClient,
  ) {}

  private prismaFileToFile(prismaFile: {
    id: string;
    name: string;
    suggestedName: string;
    content: string;
    summary: string | null;
    createdAt: Date;
    updatedAt: Date;
    caseId: string;
    metadata: Prisma.JsonValue | null;
    processingData: Prisma.JsonValue | null;
    type: string;
  }): File {
    return {
      ...prismaFile,
      metadata: prismaFile.metadata as FileMetadata | null,
      processingData: prismaFile.processingData as unknown as ProcessingData,
      type: prismaFile.type as File['type'],
    };
  }

  async findById(id: string): Promise<File | null> {
    const prismaFile = await this.prisma.file.findUnique({ where: { id } });
    return prismaFile ? this.prismaFileToFile(prismaFile) : null;
  }

  async findAllByCase(caseId: string): Promise<File[]> {
    const prismaFiles = await this.prisma.file.findMany({ where: { caseId } });
    return prismaFiles.map((file) => this.prismaFileToFile(file));
  }

  async create(data: Omit<File, 'id' | 'createdAt' | 'updatedAt'>): Promise<File> {
    const prismaFile = await this.prisma.file.create({
      data: {
        ...data,
        metadata: data.metadata as unknown as Prisma.InputJsonValue,
        processingData: data.processingData as unknown as Prisma.InputJsonValue,
      },
    });
    return this.prismaFileToFile(prismaFile);
  }

  async updateMetadata(id: string, metadata: FileMetadata | null): Promise<File> {
    const prismaFile = await this.prisma.file.update({
      where: { id },
      data: {
        metadata: metadata as unknown as Prisma.InputJsonValue,
      },
    });
    return this.prismaFileToFile(prismaFile);
  }

  async updateSummaryAndName(
    id: string,
    summary: string | null,
    suggestedName: string | null,
  ): Promise<File> {
    const updateData: {
      summary: string | null;
      suggestedName?: string;
    } = {
      summary,
    };

    // Só atualiza suggestedName se uma sugestão foi fornecida
    if (suggestedName !== null) {
      updateData.suggestedName = suggestedName;
    }

    const prismaFile = await this.prisma.file.update({
      where: { id },
      data: updateData,
    });
    return this.prismaFileToFile(prismaFile);
  }

  async updateProcessingData(id: string, processingData: ProcessingData): Promise<File> {
    const prismaFile = await this.prisma.file.update({
      where: { id },
      data: {
        processingData: processingData as unknown as Prisma.InputJsonValue,
      },
    });
    return this.prismaFileToFile(prismaFile);
  }

  async updateProcessingStatus(
    id: string,
    updates: Partial<ProcessingData>
  ): Promise<File> {
    // Primeiro obtém o arquivo atual
    const currentFile = await this.findById(id);
    if (!currentFile) {
      throw new Error(`File with ID ${id} not found`);
    }

    // Faz merge dos dados existentes com as atualizações
    const updatedProcessingData: ProcessingData = {
      ...currentFile.processingData,
      ...updates,
    };

    // Atualiza apenas os campos especificados
    return this.updateProcessingData(id, updatedProcessingData);
  }

  async delete(id: string): Promise<File> {
    const prismaFile = await this.prisma.file.delete({ where: { id } });
    return this.prismaFileToFile(prismaFile);
  }
}

