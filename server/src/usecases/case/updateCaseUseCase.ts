import { inject, injectable } from 'inversify';
import { Case } from '../../entities/case';
import { CaseRepository } from '../../repositories/caseRepository';
import { TYPES } from '../../container/types';
import { EventEmitterService } from '../../services/eventEmitterService';

export interface UpdateCaseInput {
  id: string;
  name?: string;
}

@injectable()
export class UpdateCaseUseCase {
  constructor(
    @inject(TYPES.CaseRepository)
    private readonly caseRepository: CaseRepository,
    @inject(TYPES.EventEmitterService)
    private readonly eventEmitter: EventEmitterService,
  ) {}

  async execute({ id, name }: UpdateCaseInput): Promise<Case> {
    const updateData: Partial<Pick<Case, 'name'>> = {};
    if (name !== undefined) {
      updateData.name = name;
    }
    const updatedCase = await this.caseRepository.update(id, updateData);
    
    // Emit case updated event
    this.eventEmitter.emitCaseUpdated(updatedCase);
    
    return updatedCase;
  }
}


