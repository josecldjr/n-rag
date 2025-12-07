import { Worker, Job } from 'bullmq';
import { createRedisConnection } from '../config/redis';
import {
  FILE_PROCESSING_QUEUE_NAME,
  FileProcessingJobData,
} from '../queues/fileProcessingQueue';
import { routeFileProcessing } from '../services/fileProcessingRouter';

// Cria a conexão Redis compartilhada
const connection = createRedisConnection();

// Cria o worker para processar arquivos
export const fileProcessingWorker = new Worker<FileProcessingJobData>(
  FILE_PROCESSING_QUEUE_NAME,
  async (job: Job<FileProcessingJobData>) => {
    const { fileId, fileType } = job.data;

    console.log(
      `[File Processing] Processando arquivo: (ID: ${fileId}) Tipo: ${fileType}`,
    );

    try {
      await routeFileProcessing(job.data);

      console.log(`[File Processing] Arquivo processado com sucesso: ${fileId}`);

      return {
        success: true,
        fileId,
        processedAt: new Date().toISOString(),
      };
    } catch (error) {
      console.error(`[File Processing] Erro ao processar arquivo ${fileId}:`, error);
      throw error;
    }
  },
  {
    connection,
    concurrency: 5, // Processa até 5 arquivos simultaneamente
    limiter: {
      max: 10, // Máximo de 10 jobs por período
      duration: 1000, // Período de 1 segundo
    },
  }
);

// Event listeners para monitoramento
fileProcessingWorker.on('completed', (job) => {
  console.log(`[File Processing Worker] Job ${job.id} completado`);
});

fileProcessingWorker.on('failed', (job, err) => {
  console.error(`[File Processing Worker] Job ${job?.id} falhou:`, err?.message);
});

fileProcessingWorker.on('error', (err) => {
  console.error('[File Processing Worker] Erro no worker:', err);
});

