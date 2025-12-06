import { inject, injectable } from 'inversify';
import { Case } from '../../entities/case';
import { CaseRepository } from '../../repositories/caseRepository';
import { TYPES } from '../../container/types';

export interface DeleteCaseInput {
  id: string;
}

@injectable()
export class DeleteCaseUseCase {
  constructor(
    @inject(TYPES.CaseRepository)
    private readonly caseRepository: CaseRepository,
  ) {}

  async execute({ id }: DeleteCaseInput): Promise<Case> {
    return this.caseRepository.delete(id);
  }
}


