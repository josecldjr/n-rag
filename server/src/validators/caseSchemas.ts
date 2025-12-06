import { z } from 'zod';

export const idParamSchema = z.object({
  id: z.string().uuid(),
});

export const createCaseBodySchema = z.object({
  name: z.string().min(1),
});

export const updateCaseBodySchema = z.object({
  name: z.string().min(1).optional(),
});

