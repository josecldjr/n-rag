import { OpenAIEmbeddings } from '@langchain/openai';
import { ChunkWithMetadata, SourceType } from '../types/chunk';
import { getPineconeIndex } from '../utils/pineconeUtils';

const CHUNK_SIZE = 1000;
const CHUNK_OVERLAP = 200;
const BATCH_SIZE = 100;

/**
 * Splits text into chunks using recursive strategy with hierarchical separators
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
      // No separators: divide by characters
      const result: string[] = [];
      for (let i = 0; i < text.length; i += chunkSize - chunkOverlap) {
        result.push(text.slice(i, i + chunkSize));
      }
      return result;
    }

    const separator = separators[0];
    const remainingSeparators = separators.slice(1);

    if (!separator) {
      // No separator: divide by characters
      const result: string[] = [];
      for (let i = 0; i < text.length; i += chunkSize - chunkOverlap) {
        result.push(text.slice(i, i + chunkSize));
      }
      return result;
    }

    if (separator === '') {
      // Last separator: divide by characters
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
          // Add overlap
          const overlapText = currentChunk.slice(-chunkOverlap);
          currentChunk = overlapText + separator + textPart;
        } else {
          // Chunk too large, try to divide recursively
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
 * Creates chunks from PDF pages using recursive strategy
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

    // Splits page text into chunks
    const pageChunks = splitTextRecursively(
      pageText.trim(),
      CHUNK_SIZE,
      CHUNK_OVERLAP,
    );

    // Adds metadata to each chunk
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
 * Generates embeddings for chunks using OpenAIEmbeddings
 */
async function generateEmbeddings(
  chunks: ChunkWithMetadata[],
): Promise<number[][]> {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY is not configured');
  }

  const embeddings = new OpenAIEmbeddings({
    openAIApiKey: process.env.OPENAI_API_KEY,
    modelName: 'text-embedding-3-small',
  });

  const texts = chunks.map((chunk) => chunk.content);
  const embeddingsList: number[][] = [];

  // Processes in batches for efficiency
  for (let i = 0; i < texts.length; i += BATCH_SIZE) {
    const batch = texts.slice(i, i + BATCH_SIZE);
    const batchEmbeddings = await embeddings.embedDocuments(batch);
    embeddingsList.push(...batchEmbeddings);
  }

  return embeddingsList;
}

/**
 * Stores embeddings in Pinecone with complete metadata
 */
async function storeInPinecone(
  chunks: ChunkWithMetadata[],
  embeddings: number[][],
  caseId: string,
): Promise<void> {
  const index = getPineconeIndex();

  // Prepares vectors for upsert
  const vectors = chunks
    .map((chunk, index) => {
      const embedding = embeddings[index];
      if (!embedding) {
        return null;
      }

      // Generates unique ID based on source type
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

      // Adds page only if not null (Pinecone doesn't accept null)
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

  // Upsert in batches for efficiency
  for (let i = 0; i < vectors.length; i += BATCH_SIZE) {
    const batch = vectors.slice(i, i + BATCH_SIZE);
    await index.namespace(caseId).upsert(batch);
  }
}

/**
 * Processes PDF for RAG: creates chunks, generates embeddings and stores in Pinecone
 */
export async function processPdfForRAG(
  pagesText: { [key: number]: string },
  fileId: string,
  fileName: string,
  caseId: string,
): Promise<number> {
  try {
    console.log(`[PDF RAG] Starting RAG processing for file ${fileId}`);

    // Check if Pinecone is configured
    if (!process.env.PINECONE_API_KEY || !process.env.PINECONE_INDEX) {
      console.warn('[PDF RAG] Pinecone not configured, skipping RAG processing');
      return 0;
    }

    // Creates chunks from pages
    console.log(`[PDF RAG] Creating PDF chunks`);
    const chunks = createChunksFromPages(pagesText, fileId, fileName, caseId);

    if (chunks.length === 0) {
      console.warn('[PDF RAG] No chunks created (PDF may be empty)');
      return 0;
    }

    console.log(`[PDF RAG] ${chunks.length} chunks created`);

    // Generates embeddings
    console.log(`[PDF RAG] Generating embeddings for ${chunks.length} chunks`);
    const embeddings = await generateEmbeddings(chunks);
    console.log(`[PDF RAG] ${embeddings.length} embeddings generated`);

    // Stores in Pinecone
    console.log(`[PDF RAG] Storing in Pinecone (namespace: ${caseId})`);
    await storeInPinecone(chunks, embeddings, caseId);
    console.log(`[PDF RAG] RAG processing completed successfully`);

    return chunks.length;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error(`[PDF RAG] Error processing RAG:`, errorMessage);
    
    // Doesn't throw error to not break main processing
    return 0;
  }
}

