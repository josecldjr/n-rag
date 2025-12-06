export const TYPES = {
  PrismaClient: Symbol.for('PrismaClient'),

  CaseRepository: Symbol.for('CaseRepository'),

  CreateCaseUseCase: Symbol.for('CreateCaseUseCase'),
  GetCaseByIdUseCase: Symbol.for('GetCaseByIdUseCase'),
  ListCasesUseCase: Symbol.for('ListCasesUseCase'),
  UpdateCaseUseCase: Symbol.for('UpdateCaseUseCase'),
  DeleteCaseUseCase: Symbol.for('DeleteCaseUseCase'),
} as const;

export type TypesKeys = keyof typeof TYPES;


