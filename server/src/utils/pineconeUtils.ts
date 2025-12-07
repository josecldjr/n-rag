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

