import { FileType } from '../entities/file';
import { FileProcessingJobData } from '../queues/fileProcessingQueue';
import { processPdfAndSaveMetadata } from './pdfProcessor';

/**
 * Roteia o processamento de arquivos com base no tipo.
 * Por enquanto apenas PDFs são tratados.
 */
export async function routeFileProcessing(job: FileProcessingJobData): Promise<void> {
  const { fileId, fileType, filePath } = job;

  switch (fileType) {
    case FileType.PDF:
      await processPdfAndSaveMetadata(fileId, filePath);
      break;

    default:
      // Outros tipos ainda não possuem processamento específico
      break;
  }
}


