import { Router } from 'express';
import { createBullBoard } from '@bull-board/api';
import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { ExpressAdapter } from '@bull-board/express';
import { fileProcessingQueue } from '../queues/fileProcessingQueue';

const router = Router();

// Configura o Bull Board
const serverAdapter = new ExpressAdapter();
serverAdapter.setBasePath('/admin/queues');

createBullBoard({
  queues: [new BullMQAdapter(fileProcessingQueue)],
  serverAdapter,
});

// Rota para o dashboard do BullMQ
// O serverAdapter.getRouter() já retorna um router configurado
router.use('/queues', serverAdapter.getRouter());

export { router as adminRoutes };

