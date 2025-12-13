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

// Creates shared Redis connection
const connection = createRedisConnection();

// Creates file processing queue
export const fileProcessingQueue = new Queue<FileProcessingJobData>(FILE_PROCESSING_QUEUE_NAME, {
  connection,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
    removeOnComplete: {
      age: 24 * 3600, // Removes completed jobs after 24 hours
      count: 1000, // Keeps at most 1000 completed jobs
    },
    removeOnFail: {
      age: 7 * 24 * 3600, // Removes failed jobs after 7 days
    },
  },
});

// Helper function to add job to queue
export async function addFileProcessingJob(data: FileProcessingJobData) {
  return fileProcessingQueue.add(FILE_PROCESSING_JOB_NAME, data, {
    priority: 1,
  });
}

