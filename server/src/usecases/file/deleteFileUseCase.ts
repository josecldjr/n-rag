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
    // Primeiro busca o arquivo para obter o caseId necessário para deletar do Pinecone
    const file = await this.fileRepository.findById(id);
    if (!file) {
      throw new Error(`File with ID ${id} not found`);
    }

    // Deleta os dados relacionados no Pinecone (chunks e embeddings)
    await deletePineconeVectorsByFileId(file.caseId, id);

    // Depois deleta o arquivo do banco de dados
    return this.fileRepository.delete(id);
  }
}
