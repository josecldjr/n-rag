import { FileType } from '../entities/file';
import { FileProcessingJobData } from '../queues/fileProcessingQueue';
import { processPdfAndSaveMetadata } from './pdfProcessor';

/**
 * Routes file processing based on type.
 * For now only PDFs are handled.
 */
export async function routeFileProcessing(job: FileProcessingJobData): Promise<void> {
  const { fileId, fileType, filePath } = job;

  switch (fileType) {
    case FileType.PDF:
      await processPdfAndSaveMetadata(fileId, filePath);
      break;

    default:
      // Other types don't have specific processing yet
      break;
  }
}


