import { container } from '../container/inversify.config';
import { TYPES } from '../container/types';
import { FileRepository } from '../repositories/fileRepository';
import { FileMetadata } from '../entities/file';
import { IFileStorage } from '../interfaces/fileStorage';
import { extractPdfData } from './pdfExtractor';
import { summarizePdf } from './pdfSummarizer';
import { processPdfForRAG } from './pdfRagService';

/**
 * Processes a PDF from a storage path,
 * extracts the number of pages and text from each page,
 * and saves this information in the File metadata.
 */
export async function processPdfAndSaveMetadata(
  fileId: string,
  filePath: string,
): Promise<void> {
  if (!fileId || !filePath) {
    throw new Error('fileId and filePath are required');
  }

  console.log(`[PDF Processor] Starting file processing ${fileId}`);

  const fileRepository = container.get<FileRepository>(TYPES.FileRepository);
  const fileStorage = container.get<IFileStorage>(TYPES.FileStorage);

  // Check if file exists in database
  const file = await fileRepository.findById(fileId);
  if (!file) {
    throw new Error(`File with ID ${fileId} not found in database`);
  }

  // Download file from storage
  let pdfBytes: Buffer;
  try {
    console.log(`[PDF Processor] Downloading file from storage: ${filePath}`);
    pdfBytes = await fileStorage.downloadFile(filePath);
    
    if (!pdfBytes || pdfBytes.length === 0) {
      throw new Error('Downloaded file is empty');
  }

    console.log(`[PDF Processor] File downloaded successfully. Size: ${pdfBytes.length} bytes`);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error(`[PDF Processor] Error downloading file:`, errorMessage);
    throw new Error(`Failed to download file from storage: ${errorMessage}`);
  }

  // Extracts PDF data
  const extractedData = await extractPdfData(pdfBytes);

  // Processes PDF for RAG (chunking, embeddings and storage in Pinecone)
  try {
    await processPdfForRAG(
      extractedData.pages,
      fileId,
      file.name,
      file.caseId,
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error(`[PDF Processor] Error processing RAG:`, errorMessage);
    // Don't throw error here to not break main processing
  }

  // Generates summary and name suggestion using LLM
  const summarizeResult = await summarizePdf(
    extractedData.pages,
    file.name,
    fileId,
  );

  // Prepares new metadata
  const currentMetadata: FileMetadata | null = file.metadata;

  const newMetadata: FileMetadata = {
    pageCount: extractedData.pageCount,
    pages: {
      ...(currentMetadata?.pages ?? {}),
      ...extractedData.pages,
    },
  };

  // Updates metadata in database
  try {
    console.log(`[PDF Processor] Saving metadata to database`);
  await fileRepository.updateMetadata(fileId, newMetadata);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error(`[PDF Processor] Error saving metadata:`, errorMessage);
    throw new Error(`Failed to save metadata: ${errorMessage}`);
  }

  // Updates summary and suggestedName
  try {
    console.log(`[PDF Processor] Updating summary and suggested name`);
    await fileRepository.updateSummaryAndName(
      fileId,
      summarizeResult.summary || null,
      summarizeResult.suggestedName,
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error(`[PDF Processor] Error updating summary and name:`, errorMessage);
    // Don't throw error here to not break processing if only summarization fails
  }

  console.log(`[PDF Processor] Processing completed successfully for file ${fileId}`);
}


