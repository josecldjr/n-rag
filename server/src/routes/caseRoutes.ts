import { Router, Request, Response } from 'express';
import { idParamSchema, createCaseBodySchema, updateCaseBodySchema } from '../validators/caseSchemas';
  import { container } from '../container/inversify.config';
import { TYPES } from '../container/types';
import { CreateCaseUseCase } from '../usecases/case/createCaseUseCase';
import { GetCaseByIdUseCase } from '../usecases/case/getCaseByIdUseCase';
import { ListCasesUseCase } from '../usecases/case/listCasesUseCase';
import { UpdateCaseUseCase } from '../usecases/case/updateCaseUseCase';
import { DeleteCaseUseCase } from '../usecases/case/deleteCaseUseCase';

const router = Router();

router.get('/', async (_req: Request, res: Response) => {
  try {
    const usecase = container.get<ListCasesUseCase>(TYPES.ListCasesUseCase);
    const cases = await usecase.execute();
    res.json(cases);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao listar casos' });
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  const parseParams = idParamSchema.safeParse(req.params);

  if (!parseParams.success) {
    return res.status(400).json({
      message: 'Parâmetros inválidos',
      issues: parseParams.error.flatten(),
    });
  }

  const { id } = parseParams.data;

  try {
    const usecase = container.get<GetCaseByIdUseCase>(TYPES.GetCaseByIdUseCase);
    const item = await usecase.execute({ id });

    if (!item) {
      return res.status(404).json({ message: 'Case não encontrado' });
    }

    res.json(item);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao buscar caso' });
  }
});

router.post('/', async (req: Request, res: Response) => {
  const parseBody = createCaseBodySchema.safeParse(req.body);

  if (!parseBody.success) {
    return res.status(400).json({
      message: 'Dados inválidos',
      issues: parseBody.error.flatten(),
    });
  }

  const { name } = parseBody.data;

  try {
    const usecase = container.get<CreateCaseUseCase>(TYPES.CreateCaseUseCase);
    const created = await usecase.execute({ name });
    res.status(201).json(created);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao criar caso' });
  }
});

router.put('/:id', async (req: Request, res: Response) => {
  const parseParams = idParamSchema.safeParse(req.params);
  const parseBody = updateCaseBodySchema.safeParse(req.body);

  if (!parseParams.success || !parseBody.success) {
    return res.status(400).json({
      message: 'Dados inválidos',
      issues: {
        params: !parseParams.success ? parseParams.error.flatten() : null,
        body: !parseBody.success ? parseBody.error.flatten() : null,
      },
    });
  }

  const { id } = parseParams.data;
  const { name } = parseBody.data;

  try {
    const usecase = container.get<UpdateCaseUseCase>(TYPES.UpdateCaseUseCase);
    const updated = await usecase.execute(
      name !== undefined ? { id, name } : { id },
    );
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao atualizar caso' });
  }
});

router.delete('/:id', async (req: Request, res: Response) => {
  const parseParams = idParamSchema.safeParse(req.params);

  if (!parseParams.success) {
    return res.status(400).json({
      message: 'Parâmetros inválidos',
      issues: parseParams.error.flatten(),
    });
  }

  const { id } = parseParams.data;

  try {
    const usecase = container.get<DeleteCaseUseCase>(TYPES.DeleteCaseUseCase);
    const deleted = await usecase.execute({ id });
    res.json(deleted);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao remover caso' });
  }
});

export { router as caseRoutes };


