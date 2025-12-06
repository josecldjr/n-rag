import { inject, injectable } from 'inversify';
import { Case } from '../../entities/case';
import { CaseRepository } from '../../repositories/caseRepository';
import { ChatRepository } from '../../repositories/chatRepository';
import { TYPES } from '../../container/types';

export interface CreateCaseInput {
  name: string;
}

@injectable()
export class CreateCaseUseCase {
  constructor(
    @inject(TYPES.CaseRepository)
    private readonly caseRepository: CaseRepository,
    @inject(TYPES.ChatRepository)
    private readonly chatRepository: ChatRepository,
  ) {}

  async execute(input: CreateCaseInput): Promise<Case> {
    // Cria o case
    const newCase = await this.caseRepository.create({
      name: input.name,
    });

    // Cria automaticamente um chat associado ao case
    await this.chatRepository.create({
      caseId: newCase.id,
    });

    return newCase;
  }
}


