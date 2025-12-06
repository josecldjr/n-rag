import { z } from 'zod';

export const chatIdParamSchema = z.object({
  chatId: z.string().uuid('ID do chat deve ser um UUID válido'),
});

export const sendMessageBodySchema = z.object({
  content: z.string().min(1, 'O conteúdo da mensagem não pode estar vazio'),
});

export const caseIdParamSchema = z.object({
  caseId: z.string().uuid('ID do case deve ser um UUID válido'),
});

