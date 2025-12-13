import 'reflect-metadata';
import { Container } from 'inversify';
import { PrismaClient } from '../../generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import { TYPES } from './types';
import { CaseRepository } from '../repositories/caseRepository';
import { ChatRepository } from '../repositories/chatRepository';
import { ChatMessageRepository } from '../repositories/chatMessageRepository';
import { FileRepository } from '../repositories/fileRepository';
import { IFileStorage } from '../interfaces/fileStorage';
import { S3FileStorage } from '../services/s3FileStorage';
import { CreateCaseUseCase } from '../usecases/case/createCaseUseCase';
import { GetCaseByIdUseCase } from '../usecases/case/getCaseByIdUseCase';
import { ListCasesUseCase } from '../usecases/case/listCasesUseCase';
import { UpdateCaseUseCase } from '../usecases/case/updateCaseUseCase';
import { DeleteCaseUseCase } from '../usecases/case/deleteCaseUseCase';
import { SendChatMessageUseCase } from '../usecases/chat/sendChatMessageUseCase';
import { UploadFileUseCase } from '../usecases/file/uploadFileUseCase';
import { GetFileByIdUseCase } from '../usecases/file/getFileByIdUseCase';
import { DeleteFileUseCase } from '../usecases/file/deleteFileUseCase';
import { RedisPubSub } from '../services/websocket/redisPubSub';
import { EventEmitterService } from '../services/eventEmitterService';

const container = new Container();

// Prisma - single shared instance with adapter
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const prismaClient = new PrismaClient({
  adapter: new PrismaPg(pool),
});

container.bind<PrismaClient>(TYPES.PrismaClient).toConstantValue(prismaClient);

// Repositories
container.bind<CaseRepository>(TYPES.CaseRepository).to(CaseRepository);
container.bind<ChatRepository>(TYPES.ChatRepository).to(ChatRepository);
container.bind<ChatMessageRepository>(TYPES.ChatMessageRepository).to(ChatMessageRepository);
container.bind<FileRepository>(TYPES.FileRepository).to(FileRepository);

// Services
container.bind<IFileStorage>(TYPES.FileStorage).to(S3FileStorage);
container.bind<RedisPubSub>(TYPES.RedisPubSub).to(RedisPubSub).inSingletonScope();
container.bind<EventEmitterService>(TYPES.EventEmitterService).to(EventEmitterService);

// Case Use Cases (CRUD)
container.bind<CreateCaseUseCase>(TYPES.CreateCaseUseCase).to(CreateCaseUseCase);
container.bind<GetCaseByIdUseCase>(TYPES.GetCaseByIdUseCase).to(GetCaseByIdUseCase);
container.bind<ListCasesUseCase>(TYPES.ListCasesUseCase).to(ListCasesUseCase);
container.bind<UpdateCaseUseCase>(TYPES.UpdateCaseUseCase).to(UpdateCaseUseCase);
container.bind<DeleteCaseUseCase>(TYPES.DeleteCaseUseCase).to(DeleteCaseUseCase);
container.bind<SendChatMessageUseCase>(TYPES.SendChatMessageUseCase).to(SendChatMessageUseCase);
container.bind<UploadFileUseCase>(TYPES.UploadFileUseCase).to(UploadFileUseCase);
container.bind<GetFileByIdUseCase>(TYPES.GetFileByIdUseCase).to(GetFileByIdUseCase);
container.bind<DeleteFileUseCase>(TYPES.DeleteFileUseCase).to(DeleteFileUseCase);

export { container };


