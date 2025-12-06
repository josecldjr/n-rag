import { z } from 'zod';

export const caseIdParamSchema = z.object({
  caseId: z.string().uuid('ID do case deve ser um UUID válido'),
});

export const uploadFileBodySchema = z.object({
  fileName: z.string().min(1, 'O nome do arquivo é obrigatório'),
  contentType: z.string().optional(),
});

