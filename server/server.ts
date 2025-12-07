import 'dotenv/config';
import { Pinecone } from '@pinecone-database/pinecone';
import express, { Request, Response } from 'express';
import { OpenAI } from 'openai';
import { PrismaClient } from './generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import cors from 'cors';
import { caseRoutes } from './src/routes/caseRoutes';
import { chatRoutes } from './src/routes/chatRoutes';
import { fileRoutes } from './src/routes/fileRoutes';
import { adminRoutes } from './src/routes/adminRoutes';
import { fileProcessingWorker } from './src/workers/fileProcessingWorker';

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

// Cria um pool de conexões usando a connection string e passa para o adaptador PrismaPg
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

const prisma = new PrismaClient({
  adapter: new PrismaPg(pool),
});

// Registra as rotas de cases
app.use('/cases', caseRoutes);
// Registra as rotas de chat
app.use('/chats', chatRoutes);
// Registra as rotas de arquivos
app.use('/cases', fileRoutes);
// Registra as rotas de admin (dashboard BullMQ)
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
    console.log('Conectado ao PostgreSQL com Prisma');

    // Inicializa o worker de processamento de arquivos
    console.log('Worker de processamento de arquivos iniciado');

    app.listen(PORT, () => {
      console.log(`Servidor rodando na porta ${PORT}`);
    });
  } catch (error) {
    console.error('Erro ao conectar no banco de dados', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('Encerrando worker de processamento de arquivos...');
  await fileProcessingWorker.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('Encerrando worker de processamento de arquivos...');
  await fileProcessingWorker.close();
  process.exit(0);
});

void start();

