import { Router, Request, Response } from 'express';
import multer from 'multer';
import { caseIdParamSchema, uploadFileBodySchema } from '../validators/fileSchemas';
import { container } from '../container/inversify.config';
import { TYPES } from '../container/types';
import { UploadFileUseCase } from '../usecases/file/uploadFileUseCase';
import { FileRepository } from '../repositories/fileRepository';

const router = Router();

// Configuração do multer para processar arquivos em memória
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 500 * 1024 * 1024, // 10MB
  },
});

// POST /cases/:caseId/files - Upload de arquivo
router.post('/:caseId/files', upload.single('file'), async (req: Request, res: Response) => {
  const parseParams = caseIdParamSchema.safeParse(req.params);
  const parseBody = uploadFileBodySchema.safeParse(req.body);

  if (!parseParams.success || !parseBody.success) {
    return res.status(400).json({
      message: 'Dados inválidos',
      issues: {
        params: !parseParams.success ? parseParams.error.flatten() : null,
        body: !parseBody.success ? parseBody.error.flatten() : null,
      },
    });
  }

  // Verifica se o arquivo foi enviado
  if (!req.file) {
    return res.status(400).json({
      message: 'Arquivo não fornecido',
    });
  }

  const { caseId } = parseParams.data;
  const { fileName, contentType } = parseBody.data;

  try {
    const usecase = container.get<UploadFileUseCase>(TYPES.UploadFileUseCase);
    const file = await usecase.execute({
      caseId,
      file: req.file.buffer,
      fileName: fileName || req.file.originalname,
      contentType: contentType || req.file.mimetype,
    });

    res.status(201).json(file);
  } catch (error) {
    if (error instanceof Error && error.message === 'Case não encontrado') {
      return res.status(404).json({ message: error.message });
    }
    res.status(500).json({ message: 'Erro ao fazer upload do arquivo' });
  }
});

// GET /cases/:caseId/files - Lista arquivos de um case
router.get('/:caseId/files', async (req: Request, res: Response) => {
  const parseParams = caseIdParamSchema.safeParse(req.params);

  if (!parseParams.success) {
    return res.status(400).json({
      message: 'Parâmetros inválidos',
      issues: parseParams.error.flatten(),
    });
  }

  const { caseId } = parseParams.data;

  try {
    const fileRepository = container.get<FileRepository>(TYPES.FileRepository);
    const files = await fileRepository.findAllByCase(caseId);
    res.json(files);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao buscar arquivos do case' });
  }
});

export { router as fileRoutes };

