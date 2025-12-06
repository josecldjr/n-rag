import 'reflect-metadata';
import { Container } from 'inversify';
import { PrismaClient } from '../../generated/prisma/client';
import { TYPES } from './types';
import { CaseRepository } from '../repositories/caseRepository';
import { CreateCaseUseCase } from '../usecases/case/createCaseUseCase';
import { GetCaseByIdUseCase } from '../usecases/case/getCaseByIdUseCase';
import { ListCasesUseCase } from '../usecases/case/listCasesUseCase';
import { UpdateCaseUseCase } from '../usecases/case/updateCaseUseCase';
import { DeleteCaseUseCase } from '../usecases/case/deleteCaseUseCase';

const container = new Container();

// Prisma – instância única compartilhada
container.bind<PrismaClient>(TYPES.PrismaClient).toConstantValue(
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-expect-error Tipagem do Prisma 7 exige opções, mas usamos configuração do prisma.config.ts
  new PrismaClient(),
);

// Repositórios
container.bind<CaseRepository>(TYPES.CaseRepository).to(CaseRepository);

// Usecases de Case (CRUD)
container.bind<CreateCaseUseCase>(TYPES.CreateCaseUseCase).to(CreateCaseUseCase);
container.bind<GetCaseByIdUseCase>(TYPES.GetCaseByIdUseCase).to(GetCaseByIdUseCase);
container.bind<ListCasesUseCase>(TYPES.ListCasesUseCase).to(ListCasesUseCase);
container.bind<UpdateCaseUseCase>(TYPES.UpdateCaseUseCase).to(UpdateCaseUseCase);
container.bind<DeleteCaseUseCase>(TYPES.DeleteCaseUseCase).to(DeleteCaseUseCase);

export { container };


