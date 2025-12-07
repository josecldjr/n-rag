import { z } from 'zod';

export const chatIdParamSchema = z.object({
  chatId: z.string().uuid('Chat ID must be a valid UUID'),
});

export const sendMessageBodySchema = z.object({
  content: z.string().min(1, 'Message content cannot be empty'),
});

export const caseIdParamSchema = z.object({
  caseId: z.string().uuid('Case ID must be a valid UUID'),
});

