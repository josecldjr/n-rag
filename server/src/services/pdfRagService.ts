import { OpenAIEmbeddings } from '@langchain/openai';
import { ChunkWithMetadata, SourceType } from '../types/chunk';
import { getPineconeIndex } from '../utils/pineconeUtils';

const CHUNK_SIZE = 1000;
const CHUNK_OVERLAP = 200;
const BATCH_SIZE = 100;

/**
 * Quebra texto em chunks usando estratégia recursiva com separadores hierárquicos
 */
function splitTextRecursively(
  text: string,
  chunkSize: number,
  chunkOverlap: number,
): string[] {
  const separators = ['\n\n', '\n', '. ', ' ', ''];
  const chunks: string[] = [];

  function splitText(text: string, separators: string[]): string[] {
    if (text.length <= chunkSize) {
      return [text];
    }

    if (separators.length === 0) {
      // Sem separadores: divide por caracteres
      const result: string[] = [];
      for (let i = 0; i < text.length; i += chunkSize - chunkOverlap) {
        result.push(text.slice(i, i + chunkSize));
      }
      return result;
    }

    const separator = separators[0];
    const remainingSeparators = separators.slice(1);

    if (!separator) {
      // Sem separador: divide por caracteres
      const result: string[] = [];
      for (let i = 0; i < text.length; i += chunkSize - chunkOverlap) {
        result.push(text.slice(i, i + chunkSize));
      }
      return result;
    }

    if (separator === '') {
      // Último separador: divide por caracteres
      const result: string[] = [];
      for (let i = 0; i < text.length; i += chunkSize - chunkOverlap) {
        result.push(text.slice(i, i + chunkSize));
      }
      return result;
    }

    const splits = text.split(separator);
    const currentChunks: string[] = [];
    let currentChunk = '';

    for (const textPart of splits) {
      const testChunk = currentChunk
        ? currentChunk + separator + textPart
        : textPart;

      if (testChunk.length <= chunkSize) {
        currentChunk = testChunk;
      } else {
        if (currentChunk) {
          currentChunks.push(currentChunk);
          // Adiciona overlap
          const overlapText = currentChunk.slice(-chunkOverlap);
          currentChunk = overlapText + separator + textPart;
        } else {
          // Chunk muito grande, tenta dividir recursivamente
          currentChunks.push(...splitText(textPart, remainingSeparators));
          currentChunk = '';
        }
      }
    }

    if (currentChunk) {
      currentChunks.push(currentChunk);
    }

    return currentChunks;
  }

  return splitText(text, separators);
}

/**
 * Cria chunks a partir das páginas do PDF usando estratégia recursiva
 */
function createChunksFromPages(
  pagesText: { [key: number]: string },
  fileId: string,
  fileName: string,
  caseId: string,
): ChunkWithMetadata[] {
  const allChunks: ChunkWithMetadata[] = [];
  const pageNumbers = Object.keys(pagesText)
    .map(Number)
    .sort((a, b) => a - b);

  for (const pageNum of pageNumbers) {
    const pageText = pagesText[pageNum];
    
    if (!pageText || pageText.trim().length === 0) {
      continue;
    }

    // Quebra o texto da página em chunks
    const pageChunks = splitTextRecursively(
      pageText.trim(),
      CHUNK_SIZE,
      CHUNK_OVERLAP,
    );

    // Adiciona metadata a cada chunk
    pageChunks.forEach((chunk, chunkIndex) => {
      if (chunk.trim().length > 0) {
        allChunks.push({
          content: chunk.trim(),
          page: pageNum,
          chunkIndex,
          fileId,
          fileName,
          caseId,
          sourceType: SourceType.PDF,
        });
      }
    });
  }

  return allChunks;
}

/**
 * Gera embeddings para os chunks usando OpenAIEmbeddings
 */
async function generateEmbeddings(
  chunks: ChunkWithMetadata[],
): Promise<number[][]> {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY não está configurada');
  }

  const embeddings = new OpenAIEmbeddings({
    openAIApiKey: process.env.OPENAI_API_KEY,
    modelName: 'text-embedding-3-small',
  });

  const texts = chunks.map((chunk) => chunk.content);
  const embeddingsList: number[][] = [];

  // Processa em batches para eficiência
  for (let i = 0; i < texts.length; i += BATCH_SIZE) {
    const batch = texts.slice(i, i + BATCH_SIZE);
    const batchEmbeddings = await embeddings.embedDocuments(batch);
    embeddingsList.push(...batchEmbeddings);
  }

  return embeddingsList;
}

/**
 * Armazena embeddings no Pinecone com metadata completo
 */
async function storeInPinecone(
  chunks: ChunkWithMetadata[],
  embeddings: number[][],
  caseId: string,
): Promise<void> {
  const index = getPineconeIndex();

  // Prepara os vetores para upsert
  const vectors = chunks
    .map((chunk, index) => {
      const embedding = embeddings[index];
      if (!embedding) {
        return null;
      }

      // Gera ID único baseado no tipo de fonte
      const pageSuffix = chunk.page !== null ? `_page${chunk.page}` : '';
      const vectorId = `${chunk.fileId}${pageSuffix}_chunk${chunk.chunkIndex}`;
      
      const metadata: Record<string, string | number> = {
        fileId: chunk.fileId,
        fileName: chunk.fileName,
        caseId: chunk.caseId,
        chunkIndex: chunk.chunkIndex,
        content: chunk.content,
        sourceType: chunk.sourceType,
      };

      // Adiciona page apenas se não for null (Pinecone não aceita null)
      if (chunk.page !== null) {
        metadata.page = chunk.page;
      }

      return {
        id: vectorId,
        values: embedding,
        metadata,
      };
    })
    .filter((vector): vector is NonNullable<typeof vector> => vector !== null);

  // Upsert em batches para eficiência
  for (let i = 0; i < vectors.length; i += BATCH_SIZE) {
    const batch = vectors.slice(i, i + BATCH_SIZE);
    await index.namespace(caseId).upsert(batch);
  }
}

/**
 * Processa PDF para RAG: cria chunks, gera embeddings e armazena no Pinecone
 */
export async function processPdfForRAG(
  pagesText: { [key: number]: string },
  fileId: string,
  fileName: string,
  caseId: string,
): Promise<number> {
  try {
    console.log(`[PDF RAG] Iniciando processamento RAG para arquivo ${fileId}`);

    // Verifica se Pinecone está configurado
    if (!process.env.PINECONE_API_KEY || !process.env.PINECONE_INDEX) {
      console.warn('[PDF RAG] Pinecone não configurado, pulando processamento RAG');
      return 0;
    }

    // Cria chunks a partir das páginas
    console.log(`[PDF RAG] Criando chunks do PDF`);
    const chunks = createChunksFromPages(pagesText, fileId, fileName, caseId);

    if (chunks.length === 0) {
      console.warn('[PDF RAG] Nenhum chunk criado (PDF pode estar vazio)');
      return 0;
    }

    console.log(`[PDF RAG] ${chunks.length} chunks criados`);

    // Gera embeddings
    console.log(`[PDF RAG] Gerando embeddings para ${chunks.length} chunks`);
    const embeddings = await generateEmbeddings(chunks);
    console.log(`[PDF RAG] ${embeddings.length} embeddings gerados`);

    // Armazena no Pinecone
    console.log(`[PDF RAG] Armazenando no Pinecone (namespace: ${caseId})`);
    await storeInPinecone(chunks, embeddings, caseId);
    console.log(`[PDF RAG] Processamento RAG concluído com sucesso`);

    return chunks.length;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
    console.error(`[PDF RAG] Erro ao processar RAG:`, errorMessage);
    
    // Não lança erro para não quebrar o processamento principal
    return 0;
  }
}

