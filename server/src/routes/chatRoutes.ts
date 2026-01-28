import { Router, Request, Response } from 'express';
import { chatIdParamSchema, sendMessageBodySchema, caseIdParamSchema } from '../validators/chatSchemas';
import { container } from '../container/inversify.config';
import { TYPES } from '../container/types';
import { SendChatMessageUseCase } from '../usecases/chat/sendChatMessageUseCase';
import { ChatRepository } from '../repositories/chatRepository';
import { ChatMessageRepository } from '../repositories/chatMessageRepository';

const router = Router();

// POST /chats/:chatId/messages - Send a message in chat
router.post('/:chatId/messages', async (req: Request, res: Response) => {
  const parseParams = chatIdParamSchema.safeParse(req.params);
  const parseBody = sendMessageBodySchema.safeParse(req.body);

  if (!parseParams.success || !parseBody.success) {
    return res.status(400).json({
      message: 'Invalid data',
      issues: {
        params: !parseParams.success ? parseParams.error.flatten() : null,
        body: !parseBody.success ? parseBody.error.flatten() : null,
      },
    });
  }

  const { chatId } = parseParams.data;
  const { content } = parseBody.data;

  try {
    const usecase = container.get<SendChatMessageUseCase>(TYPES.SendChatMessageUseCase);
    const result = await usecase.execute({ chatId, content });
    res.status(200).json(result);
  } catch (error) {
    if (error instanceof Error && error.message === 'Chat not found') {
      return res.status(404).json({ message: error.message });
    }
    res.status(500).json({ message: 'Error sending message in chat' });
  }
});

// GET /chats/:chatId/messages - List chat messages
router.get('/:chatId/messages', async (req: Request, res: Response) => {
  const parseParams = chatIdParamSchema.safeParse(req.params);

  if (!parseParams.success) {
    return res.status(400).json({
      message: 'Invalid parameters',
      issues: parseParams.error.flatten(),
    });
  }

  const { chatId } = parseParams.data;

  try {
    const chatRepository = container.get<ChatRepository>(TYPES.ChatRepository);
    const chat = await chatRepository.findById(chatId);

    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    const messageRepository = container.get<ChatMessageRepository>(TYPES.ChatMessageRepository);
    const messages = await messageRepository.findAllByChat(chatId);
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching chat messages DSDAD' });
  }
});

// GET /chats/cases/:caseId - List chats of a case
router.get('/cases/:caseId', async (req: Request, res: Response) => {
  const parseParams = caseIdParamSchema.safeParse(req.params);

  if (!parseParams.success) {
    return res.status(400).json({
      message: 'Invalid parameters',
      issues: parseParams.error.flatten(),
    });
  }

  const { caseId } = parseParams.data;

  try {
    const chatRepository = container.get<ChatRepository>(TYPES.ChatRepository);
    const chats = await chatRepository.findAllByCase(caseId);
    res.json(chats);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching case chats' });
  }
});

export { router as chatRoutes };

