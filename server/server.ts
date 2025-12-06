import 'dotenv/config';
import { Pinecone } from '@pinecone-database/pinecone';
import express, { Request, Response } from 'express';
import { OpenAI } from 'openai';
import { PrismaClient } from './generated/prisma/client';

const app = express();
const PORT = process.env.PORT || 3000;

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const pinecone = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY!,
});

const index = pinecone.Index(process.env.PINECONE_INDEX!);

// @ts-expect-error PrismaClient usa a configuração do prisma.config.ts e não requer opções aqui
const prisma = new PrismaClient();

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

    app.listen(PORT, () => {
      console.log(`Servidor rodando na porta ${PORT}`);
    });
  } catch (error) {
    console.error('Erro ao conectar no banco de dados', error);
    process.exit(1);
  }
}

void start();

