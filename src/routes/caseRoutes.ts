import { Router, Request, Response } from 'express';
import { container } from './../container/inversify.config';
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
  try {
    const usecase = container.get<GetCaseByIdUseCase>(TYPES.GetCaseByIdUseCase);
    const item = await usecase.execute({ id: req.params.id });

    if (!item) {
      return res.status(404).json({ message: 'Case não encontrado' });
    }

    res.json(item);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao buscar caso' });
  }
});

router.post('/', async (req: Request, res: Response) => {
  try {
    const usecase = container.get<CreateCaseUseCase>(TYPES.CreateCaseUseCase);
    const created = await usecase.execute({ name: req.body.name });
    res.status(201).json(created);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao criar caso' });
  }
});

router.put('/:id', async (req: Request, res: Response) => {
  try {
    const usecase = container.get<UpdateCaseUseCase>(TYPES.UpdateCaseUseCase);
    const updated = await usecase.execute({
      id: req.params.id,
      name: req.body.name,
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao atualizar caso' });
  }
});

router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const usecase = container.get<DeleteCaseUseCase>(TYPES.DeleteCaseUseCase);
    const deleted = await usecase.execute({ id: req.params.id });
    res.json(deleted);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao remover caso' });
  }
});

export { router as caseRoutes };



