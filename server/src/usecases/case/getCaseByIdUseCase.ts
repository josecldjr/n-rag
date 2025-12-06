import { inject, injectable } from 'inversify';
import { Case } from '../../entities/case';
import { CaseRepository } from '../../repositories/caseRepository';
import { TYPES } from '../../container/types';

export interface GetCaseByIdInput {
  id: string;
}

@injectable()
export class GetCaseByIdUseCase {
  constructor(
    @inject(TYPES.CaseRepository)
    private readonly caseRepository: CaseRepository,
  ) {}

  async execute({ id }: GetCaseByIdInput): Promise<Case | null> {
    return this.caseRepository.findById(id);
  }
}


