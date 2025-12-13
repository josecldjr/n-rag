import { inject, injectable } from 'inversify';
import { Case } from '../../entities/case';
import { CaseRepository } from '../../repositories/caseRepository';
import { TYPES } from '../../container/types';
import { EventEmitterService } from '../../services/eventEmitterService';

export interface DeleteCaseInput {
  id: string;
}

@injectable()
export class DeleteCaseUseCase {
  constructor(
    @inject(TYPES.CaseRepository)
    private readonly caseRepository: CaseRepository,
    @inject(TYPES.EventEmitterService)
    private readonly eventEmitter: EventEmitterService,
  ) {}

  async execute({ id }: DeleteCaseInput): Promise<Case> {
    const deletedCase = await this.caseRepository.delete(id);
    
    // Emit case deleted event
    this.eventEmitter.emitCaseDeleted(deletedCase);
    
    return deletedCase;
  }
}


