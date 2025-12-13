import { inject, injectable } from 'inversify';
import { Case } from '../../entities/case';
import { CaseRepository } from '../../repositories/caseRepository';
import { ChatRepository } from '../../repositories/chatRepository';
import { TYPES } from '../../container/types';
import { EventEmitterService } from '../../services/eventEmitterService';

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
    @inject(TYPES.EventEmitterService)
    private readonly eventEmitter: EventEmitterService,
  ) {}

  async execute(input: CreateCaseInput): Promise<Case> {
    // Create the case
    const newCase = await this.caseRepository.create({
      name: input.name,
    });

    // Automatically create a chat associated with the case
    await this.chatRepository.create({
      caseId: newCase.id,
    });

    // Emit case created event
    this.eventEmitter.emitCaseCreated(newCase);

    return newCase;
  }
}


