import { inject, injectable } from 'inversify';
import { Case } from '../../entities/case';
import { CaseRepository } from '../../repositories/caseRepository';
import { TYPES } from '../../container/types';

export interface CreateCaseInput {
  name: string;
}

@injectable()
export class CreateCaseUseCase {
  constructor(
    @inject(TYPES.CaseRepository)
    private readonly caseRepository: CaseRepository,
  ) {}

  async execute(input: CreateCaseInput): Promise<Case> {
    return this.caseRepository.create({
      name: input.name,
    });
  }
}


