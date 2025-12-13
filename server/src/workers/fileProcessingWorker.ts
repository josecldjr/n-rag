import { Worker, Job } from 'bullmq';
import { createRedisConnection } from '../config/redis';
import {
  FILE_PROCESSING_QUEUE_NAME,
  FileProcessingJobData,
} from '../queues/fileProcessingQueue';
import { routeFileProcessing } from '../services/fileProcessingRouter';
import { container } from '../container/inversify.config';
import { TYPES } from '../container/types';
import { FileRepository } from '../repositories/fileRepository';
import { ProcessingStatus } from '../entities/file';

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

    const fileRepository = container.get<FileRepository>(TYPES.FileRepository);

    try {
      // Atualiza status para STARTED
      await fileRepository.updateProcessingStatus(fileId, {
        status: ProcessingStatus.STARTED,
        progress: 10,
        error: null,
        startedAt: new Date(),
      });

      console.log(`[File Processing] Status atualizado para STARTED: ${fileId}`);

      await routeFileProcessing(job.data);

      // Atualiza status para FINISHED
      await fileRepository.updateProcessingStatus(fileId, {
        status: ProcessingStatus.FINISHED,
        progress: 100,
        completedAt: new Date(),
      });

      console.log(`[File Processing] Arquivo processado com sucesso: ${fileId}`);

      return {
        success: true,
        fileId,
        processedAt: new Date().toISOString(),
      };
    } catch (error) {
      console.error(`[File Processing] Erro ao processar arquivo ${fileId}:`, error);

      // Atualiza status para ERROR
      try {
        await fileRepository.updateProcessingStatus(fileId, {
          status: ProcessingStatus.ERROR,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      } catch (updateError) {
        console.error(`[File Processing] Erro ao atualizar status de erro:`, updateError);
      }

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

