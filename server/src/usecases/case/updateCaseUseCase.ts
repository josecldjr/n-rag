import { inject, injectable } from 'inversify';
import { Case } from '../../entities/case';
import { CaseRepository } from '../../repositories/caseRepository';
import { TYPES } from '../../container/types';

export interface UpdateCaseInput {
  id: string;
  name?: string;
}

@injectable()
export class UpdateCaseUseCase {
  constructor(
    @inject(TYPES.CaseRepository)
    private readonly caseRepository: CaseRepository,
  ) {}

  async execute({ id, name }: UpdateCaseInput): Promise<Case> {
    return this.caseRepository.update(id, { name });
  }
}


