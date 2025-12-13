import { z } from 'zod';

export const caseIdParamSchema = z.object({
  caseId: z.string().uuid('Case ID must be a valid UUID'),
});

export const fileIdParamSchema = z.object({
  fileId: z.string().uuid('File ID must be a valid UUID'),
});

export const uploadFileBodySchema = z.object({
  fileName: z.string().min(1, 'File name is required'),
  contentType: z.string().optional(),
});

