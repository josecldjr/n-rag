import { Queue } from 'bullmq';
import { createRedisConnection } from '../config/redis';
import { FileType } from '../entities/file';

export const FILE_PROCESSING_QUEUE_NAME = 'file-processing';
export const FILE_PROCESSING_JOB_NAME = 'process-file';

export interface FileProcessingJobData {
  fileId: string;
  caseId: string;
  fileType: FileType;
  filePath: string;
}

// Cria a conexão Redis compartilhada
const connection = createRedisConnection();

// Cria a fila de processamento de arquivos
export const fileProcessingQueue = new Queue<FileProcessingJobData>(FILE_PROCESSING_QUEUE_NAME, {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
    removeOnComplete: {
      age: 24 * 3600, // Remove jobs completos após 24 horas
      count: 1000, // Mantém no máximo 1000 jobs completos
    },
    removeOnFail: {
      age: 7 * 24 * 3600, // Remove jobs falhos após 7 dias
    },
  },
});

// Função helper para adicionar job à fila
export async function addFileProcessingJob(data: FileProcessingJobData) {
  return fileProcessingQueue.add(FILE_PROCESSING_JOB_NAME, data, {
    priority: 1,
  });
}

