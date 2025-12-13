import { Router, Request, Response } from 'express';
import multer from 'multer';
import { caseIdParamSchema, fileIdParamSchema, uploadFileBodySchema } from '../validators/fileSchemas';
import { container } from '../container/inversify.config';
import { TYPES } from '../container/types';
import { UploadFileUseCase } from '../usecases/file/uploadFileUseCase';
import { GetFileByIdUseCase } from '../usecases/file/getFileByIdUseCase';
import { DeleteFileUseCase } from '../usecases/file/deleteFileUseCase';
import { FileRepository } from '../repositories/fileRepository';

const router = Router();

// Multer configuration to process files in memory
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 500 * 1024 * 1024, // 10MB
  },
});

// POST /cases/:caseId/files - File upload
router.post('/:caseId/files', upload.single('file'), async (req: Request, res: Response) => {
  const parseParams = caseIdParamSchema.safeParse(req.params);
  const parseBody = uploadFileBodySchema.safeParse(req.body);

  if (!parseParams.success || !parseBody.success) {
    return res.status(400).json({
      message: 'Invalid data',
      issues: {
        params: !parseParams.success ? parseParams.error.flatten() : null,
        body: !parseBody.success ? parseBody.error.flatten() : null,
      },
    });
  }

  // Verifica se o arquivo foi enviado
  if (!req.file) {
    return res.status(400).json({
      message: 'File not provided',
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
    res.status(500).json({ message: 'Error uploading file' });
  }
});

// GET /cases/:caseId/files - List files of a case
router.get('/:caseId/files', async (req: Request, res: Response) => {
  const parseParams = caseIdParamSchema.safeParse(req.params);

  if (!parseParams.success) {
    return res.status(400).json({
      message: 'Invalid parameters',
      issues: parseParams.error.flatten(),
    });
  }

  const { caseId } = parseParams.data;

  try {
    const fileRepository = container.get<FileRepository>(TYPES.FileRepository);
    const files = await fileRepository.findAllByCase(caseId);

    // Remove metadata from list response for better performance
    const filesWithoutMetadata = files.map(({ metadata, ...file }) => file);

    res.json(filesWithoutMetadata);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching case files' });
  }
});

// GET /cases/:caseId/files/:fileId - Get file details
router.get('/:caseId/files/:fileId', async (req: Request, res: Response) => {
  const parseParams = caseIdParamSchema.merge(fileIdParamSchema).safeParse(req.params);

  if (!parseParams.success) {
    return res.status(400).json({
      message: 'Invalid parameters',
      issues: parseParams.error.flatten(),
    });
  }

  const { fileId } = parseParams.data;

  try {
    const usecase = container.get<GetFileByIdUseCase>(TYPES.GetFileByIdUseCase);
    const file = await usecase.execute({ id: fileId });

    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    res.json(file);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching file details' });
  }
});

// DELETE /cases/:caseId/files/:fileId - Delete a file
router.delete('/:caseId/files/:fileId', async (req: Request, res: Response) => {
  const parseParams = caseIdParamSchema.merge(fileIdParamSchema).safeParse(req.params);

  if (!parseParams.success) {
    return res.status(400).json({
      message: 'Invalid parameters',
      issues: parseParams.error.flatten(),
    });
  }

  const { fileId } = parseParams.data;

  try {
    const usecase = container.get<DeleteFileUseCase>(TYPES.DeleteFileUseCase);
    const deleted = await usecase.execute({ id: fileId });
    res.json(deleted);
  } catch (error) {
    if (error instanceof Error && error.message === 'File not found') {
      return res.status(404).json({ message: error.message });
    }
    res.status(500).json({ message: 'Error deleting file' });
  }
});

export { router as fileRoutes };

