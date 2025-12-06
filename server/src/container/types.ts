export const TYPES = {
  PrismaClient: Symbol.for('PrismaClient'),

  CaseRepository: Symbol.for('CaseRepository'),
  ChatRepository: Symbol.for('ChatRepository'),
  ChatMessageRepository: Symbol.for('ChatMessageRepository'),

  FileStorage: Symbol.for('FileStorage'),

  CreateCaseUseCase: Symbol.for('CreateCaseUseCase'),
  GetCaseByIdUseCase: Symbol.for('GetCaseByIdUseCase'),
  ListCasesUseCase: Symbol.for('ListCasesUseCase'),
  UpdateCaseUseCase: Symbol.for('UpdateCaseUseCase'),
  DeleteCaseUseCase: Symbol.for('DeleteCaseUseCase'),
  SendChatMessageUseCase: Symbol.for('SendChatMessageUseCase'),
} as const;

export type TypesKeys = keyof typeof TYPES;


