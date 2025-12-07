import { OpenAIEmbeddings } from '@langchain/openai';
import { getPineconeIndex } from '../utils/pineconeUtils';
import { SourceType } from '../types/chunk';

const TOP_K = 5; // Número de resultados mais relevantes

export interface RAGMatch {
  content: string;
  fileName: string;
  page: number | null;
  chunkIndex: number;
  score: number;
  sourceType: SourceType;
}

/**
 * Busca documentos relevantes no Pinecone usando RAG
 */
export async function searchRelevantDocuments(
  query: string,
  caseId: string,
  topK: number = TOP_K,
): Promise<RAGMatch[]> {
  try {
    // Verifica se Pinecone está configurado
    if (!process.env.PINECONE_API_KEY || !process.env.PINECONE_INDEX) {
      console.warn('[RAG Search] Pinecone não configurado, retornando resultados vazios');
      return [];
    }

    if (!process.env.OPENAI_API_KEY) {
      console.warn('[RAG Search] OPENAI_API_KEY não configurada, retornando resultados vazios');
      return [];
    }

    // Gera embedding da query
    const embeddings = new OpenAIEmbeddings({
      openAIApiKey: process.env.OPENAI_API_KEY,
      modelName: 'text-embedding-3-small',
    });

    const queryEmbedding = await embeddings.embedQuery(query);

    // Busca no Pinecone usando namespace do caseId (namespace já garante isolamento por case)
    const index = getPineconeIndex();
    const queryResponse = await index.namespace(caseId).query({
      vector: queryEmbedding,
      topK,
      includeMetadata: true,
    });

    // Converte resultados para formato RAGMatch
    const matches: RAGMatch[] = [];
    
    for (const match of queryResponse.matches || []) {
      const metadata = match.metadata;
      if (!metadata) {
        continue;
      }

      matches.push({
        content: (metadata.content as string) || '',
        fileName: (metadata.fileName as string) || '',
        page: metadata.page !== undefined ? (metadata.page as number) : null,
        chunkIndex: (metadata.chunkIndex as number) || 0,
        score: match.score || 0,
        sourceType: (metadata.sourceType as SourceType) || SourceType.OTHER,
      });
    }

    console.log(`[RAG Search] Encontrados ${matches.length} documentos relevantes para a query`);

    return matches;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
    console.error(`[RAG Search] Erro ao buscar documentos:`, errorMessage);
    
    // Retorna array vazio em caso de erro (não quebra o chat)
    return [];
  }
}

