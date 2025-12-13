import 'dotenv/config';
import { Pinecone } from '@pinecone-database/pinecone';
import express, { Request, Response } from 'express';
import { OpenAI } from 'openai';
import { PrismaClient } from './generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import cors from 'cors';
import { createServer } from 'http';
import { caseRoutes } from './src/routes/caseRoutes';
import { chatRoutes } from './src/routes/chatRoutes';
import { fileRoutes } from './src/routes/fileRoutes';
import { adminRoutes } from './src/routes/adminRoutes';
import { fileProcessingWorker } from './src/workers/fileProcessingWorker';
import { WebSocketService } from './src/services/websocket/websocketService';
import { container } from './src/container/inversify.config';
import { TYPES } from './src/container/types';
import { RedisPubSub } from './src/services/websocket/redisPubSub';

const app = express();
// Habilita CORS para o frontend
app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());
const PORT = process.env.PORT || 3000;

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const pinecone = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY!,
});

const index = pinecone.Index(process.env.PINECONE_INDEX!);

// Creates a connection pool using the connection string and passes it to PrismaPg adapter
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

const prisma = new PrismaClient({
  adapter: new PrismaPg(pool),
});

// Registers case routes
app.use('/cases', caseRoutes);
// Registers chat routes
app.use('/chats', chatRoutes);
// Registers file routes
app.use('/cases', fileRoutes);
// Registers admin routes (BullMQ dashboard)
app.use('/admin', adminRoutes);

app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

async function start() {
  try {
    await prisma.$connect();
    console.log('Connected to PostgreSQL with Prisma');

    // Initializes file processing worker
    console.log('File processing worker started');

    // Create HTTP server
    const httpServer = createServer(app);

    // Get RedisPubSub from container
    const redisPubSub = container.get<RedisPubSub>(TYPES.RedisPubSub);

    // Initialize WebSocket service
    const corsOrigin = process.env.FRONTEND_URL || 'http://localhost:3000';
    const websocketService = new WebSocketService(httpServer, corsOrigin, redisPubSub);

    // Start HTTP server (WebSocket will be handled on the same port)
    httpServer.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`WebSocket server initialized on port ${PORT}`);
    });
  } catch (error) {
    console.error('Error connecting to database', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('Shutting down file processing worker...');
  await fileProcessingWorker.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('Shutting down file processing worker...');
  await fileProcessingWorker.close();
  process.exit(0);
});

void start();

