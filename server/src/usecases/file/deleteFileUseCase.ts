import { inject, injectable } from 'inversify';
import { File } from '../../entities/file';
import { FileRepository } from '../../repositories/fileRepository';
import { TYPES } from '../../container/types';
import { deletePineconeVectorsByFileId } from '../../utils/pineconeUtils';

export interface DeleteFileInput {
  id: string;
}

@injectable()
export class DeleteFileUseCase {
  constructor(
    @inject(TYPES.FileRepository)
    private readonly fileRepository: FileRepository,
  ) {}

  async execute({ id }: DeleteFileInput): Promise<File> {
    // First find the file to get the caseId needed to delete from Pinecone
    const file = await this.fileRepository.findById(id);
    if (!file) {
      throw new Error(`File with ID ${id} not found`);
    }

    // Delete related data in Pinecone (chunks and embeddings)
    await deletePineconeVectorsByFileId(file.caseId, id);

    // Then delete the file from the database
    return this.fileRepository.delete(id);
  }
}
