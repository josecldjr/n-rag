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
    throw new Error('fileId e filePath são obrigatórios');
  }

  console.log(`[PDF Processor] Iniciando processamento do arquivo ${fileId}`);

  const fileRepository = container.get<FileRepository>(TYPES.FileRepository);
  const fileStorage = container.get<IFileStorage>(TYPES.FileStorage);

  // Verifica se o arquivo existe no banco
  const file = await fileRepository.findById(fileId);
  if (!file) {
    throw new Error(`Arquivo com ID ${fileId} não encontrado no banco de dados`);
  }

  // Baixa o arquivo do storage
  let pdfBytes: Buffer;
  try {
    console.log(`[PDF Processor] Baixando arquivo do storage: ${filePath}`);
    pdfBytes = await fileStorage.downloadFile(filePath);
    
    if (!pdfBytes || pdfBytes.length === 0) {
      throw new Error('Arquivo baixado está vazio');
  }

    console.log(`[PDF Processor] Arquivo baixado com sucesso. Tamanho: ${pdfBytes.length} bytes`);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
    console.error(`[PDF Processor] Erro ao baixar arquivo:`, errorMessage);
    throw new Error(`Falha ao baixar arquivo do storage: ${errorMessage}`);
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
    const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
    console.error(`[PDF Processor] Erro ao processar RAG:`, errorMessage);
    // Não lança erro aqui para não quebrar o processamento principal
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
    const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
    console.error(`[PDF Processor] Erro ao salvar metadata:`, errorMessage);
    throw new Error(`Falha ao salvar metadata: ${errorMessage}`);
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
    const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
    console.error(`[PDF Processor] Erro ao atualizar resumo e nome:`, errorMessage);
    // Não lança erro aqui para não quebrar o processamento se apenas a sumarização falhar
  }

  console.log(`[PDF Processor] Processamento concluído com sucesso para arquivo ${fileId}`);
}


