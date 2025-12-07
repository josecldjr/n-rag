import { container } from '../container/inversify.config';
import { TYPES } from '../container/types';
import { FileRepository } from '../repositories/fileRepository';
import { FileMetadata } from '../entities/file';
import { IFileStorage } from '../interfaces/fileStorage';
import { extractPdfData } from './pdfExtractor';
import { summarizePdf } from './pdfSummarizer';
import { processPdfForRAG } from './pdfRagService';

/**
 * Processa um PDF a partir de um caminho no storage,
 * extrai o número de páginas e o texto de cada página,
 * e salva essas informações no metadata do File.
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

    console.log(`[PDF Processor] File baixado com sucesso. Tamanho: ${pdfBytes.length} bytes`);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error(`[PDF Processor] Error downloading file:`, errorMessage);
    throw new Error(`Failed to download file from storage: ${errorMessage}`);
  }

  // Extrai dados do PDF
  const extractedData = await extractPdfData(pdfBytes);

  // Processa PDF para RAG (chunking, embeddings e armazenamento no Pinecone)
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

  // Gera resumo e sugestão de nome usando LLM
  const summarizeResult = await summarizePdf(
    extractedData.pages,
    file.name,
    fileId,
  );

  // Prepara o novo metadata
  const currentMetadata: FileMetadata | null = file.metadata;

  const newMetadata: FileMetadata = {
    pageCount: extractedData.pageCount,
    pages: {
      ...(currentMetadata?.pages ?? {}),
      ...extractedData.pages,
    },
  };

  // Atualiza o metadata no banco
  try {
    console.log(`[PDF Processor] Salvando metadata no banco de dados`);
  await fileRepository.updateMetadata(fileId, newMetadata);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error(`[PDF Processor] Error saving metadata:`, errorMessage);
    throw new Error(`Failed to save metadata: ${errorMessage}`);
  }

  // Atualiza summary e suggestedName
  try {
    console.log(`[PDF Processor] Atualizando resumo e nome sugerido`);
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


