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

// Creates shared Redis connection
const connection = createRedisConnection();

// Creates worker to process files
export const fileProcessingWorker = new Worker<FileProcessingJobData>(
  FILE_PROCESSING_QUEUE_NAME,
  async (job: Job<FileProcessingJobData>) => {
    const { fileId, fileType } = job.data;

    console.log(
      `[File Processing] Processing file: (ID: ${fileId}) Type: ${fileType}`,
    );

    const fileRepository = container.get<FileRepository>(TYPES.FileRepository);

    try {
      // Updates status to STARTED
      await fileRepository.updateProcessingStatus(fileId, {
        status: ProcessingStatus.STARTED,
        progress: 10,
        error: null,
        startedAt: new Date(),
      });

      console.log(`[File Processing] Status updated to STARTED: ${fileId}`);

      await routeFileProcessing(job.data);

      // Updates status to FINISHED
      await fileRepository.updateProcessingStatus(fileId, {
        status: ProcessingStatus.FINISHED,
        progress: 100,
        completedAt: new Date(),
      });

      console.log(`[File Processing] File processed successfully: ${fileId}`);

      return {
        success: true,
        fileId,
        processedAt: new Date().toISOString(),
      };
    } catch (error) {
      console.error(`[File Processing] Error processing file ${fileId}:`, error);

      // Updates status to ERROR
      try {
        await fileRepository.updateProcessingStatus(fileId, {
          status: ProcessingStatus.ERROR,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      } catch (updateError) {
        console.error(`[File Processing] Error updating error status:`, updateError);
      }

      throw error;
    }
  },
  {
    connection,
    concurrency: 5, // Processes up to 5 files simultaneously
    limiter: {
      max: 10, // Maximum 10 jobs per period
      duration: 1000, // Period of 1 second
    },
  }
);

// Event listeners for monitoring
fileProcessingWorker.on('completed', (job) => {
  console.log(`[File Processing Worker] Job ${job.id} completed`);
});

fileProcessingWorker.on('failed', (job, err) => {
  console.error(`[File Processing Worker] Job ${job?.id} failed:`, err?.message);
});

fileProcessingWorker.on('error', (err) => {
  console.error('[File Processing Worker] Worker error:', err);
});

