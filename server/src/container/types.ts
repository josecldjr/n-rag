export const TYPES = {
  PrismaClient: Symbol.for('PrismaClient'),

  CaseRepository: Symbol.for('CaseRepository'),
  ChatRepository: Symbol.for('ChatRepository'),
  ChatMessageRepository: Symbol.for('ChatMessageRepository'),
  FileRepository: Symbol.for('FileRepository'),

  FileStorage: Symbol.for('FileStorage'),

  CreateCaseUseCase: Symbol.for('CreateCaseUseCase'),
  GetCaseByIdUseCase: Symbol.for('GetCaseByIdUseCase'),
  ListCasesUseCase: Symbol.for('ListCasesUseCase'),
  UpdateCaseUseCase: Symbol.for('UpdateCaseUseCase'),
  DeleteCaseUseCase: Symbol.for('DeleteCaseUseCase'),
  SendChatMessageUseCase: Symbol.for('SendChatMessageUseCase'),
  UploadFileUseCase: Symbol.for('UploadFileUseCase'),
  GetFileByIdUseCase: Symbol.for('GetFileByIdUseCase'),
  DeleteFileUseCase: Symbol.for('DeleteFileUseCase'),
  RedisPubSub: Symbol.for('RedisPubSub'),
  EventEmitterService: Symbol.for('EventEmitterService'),
} as const;

export type TypesKeys = keyof typeof TYPES;


