import { Pinecone } from '@pinecone-database/pinecone';
import { Index } from '@pinecone-database/pinecone';

let pineconeIndex: Index | null = null;

/**
 * Retorna instância do índice Pinecone configurado
 * Lê variáveis de ambiente PINECONE_API_KEY e PINECONE_INDEX
 */
export function getPineconeIndex(): Index {
  if (pineconeIndex) {
    return pineconeIndex;
  }

  const apiKey = process.env.PINECONE_API_KEY;
  const indexName = process.env.PINECONE_INDEX;

  if (!apiKey) {
    throw new Error('PINECONE_API_KEY não está configurada nas variáveis de ambiente');
  }

  if (!indexName) {
    throw new Error('PINECONE_INDEX não está configurada nas variáveis de ambiente');
  }

  const pinecone = new Pinecone({
    apiKey,
  });

  pineconeIndex = pinecone.Index(indexName);
  return pineconeIndex;
}

/**
 * Deleta todos os vetores relacionados a um fileId específico no namespace do caseId
 */
export async function deletePineconeVectorsByFileId(
  caseId: string,
  fileId: string,
): Promise<void> {
  try {
    // Verifica se Pinecone está configurado
    if (!process.env.PINECONE_API_KEY || !process.env.PINECONE_INDEX) {
      console.warn('[Pinecone Delete] Pinecone não configurado, pulando deleção');
      return;
    }

    const index = getPineconeIndex();

    // Como o Pinecone não suporta delete por filter diretamente,
    // precisamos fazer uma query para encontrar todos os vectors do fileId
    // e depois deletar por IDs
    const queryResponse = await index.namespace(caseId).query({
      vector: new Array(1536).fill(0), // Vetor zero para buscar todos
      topK: 10000, // Limite alto para pegar todos os vectors do namespace
      includeMetadata: true,
      filter: {
        fileId: { $eq: fileId },
      },
    });

    if (!queryResponse.matches || queryResponse.matches.length === 0) {
      console.log(`[Pinecone Delete] Nenhum vector encontrado para fileId: ${fileId}`);
      return;
    }

    // Extrai os IDs dos vectors encontrados
    const vectorIds = queryResponse.matches.map(match => match.id);

    console.log(`[Pinecone Delete] Deletando ${vectorIds.length} vectors para fileId: ${fileId}`);

    // Deleta os vectors em batches
    const batchSize = 100;
    for (let i = 0; i < vectorIds.length; i += batchSize) {
      const batch = vectorIds.slice(i, i + batchSize);
      await index.namespace(caseId).deleteMany(batch);
    }

    console.log(`[Pinecone Delete] ${vectorIds.length} vectors deletados com sucesso para fileId: ${fileId}`);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
    console.error(`[Pinecone Delete] Erro ao deletar vectors do fileId ${fileId}:`, errorMessage);
    // Não lança erro para não quebrar o fluxo principal de deleção
  }
}

