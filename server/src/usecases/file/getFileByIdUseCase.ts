import { inject, injectable } from 'inversify';
import { File } from '../../entities/file';
import { FileRepository } from '../../repositories/fileRepository';
import { TYPES } from '../../container/types';

export interface GetFileByIdInput {
  id: string;
}

@injectable()
export class GetFileByIdUseCase {
  constructor(
    @inject(TYPES.FileRepository)
    private readonly fileRepository: FileRepository,
  ) {}

  async execute({ id }: GetFileByIdInput): Promise<File | null> {
    return this.fileRepository.findById(id);
  }
}
