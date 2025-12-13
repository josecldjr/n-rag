import { Pinecone } from '@pinecone-database/pinecone';
import { Index } from '@pinecone-database/pinecone';

let pineconeIndex: Index | null = null;

/**
 * Returns configured Pinecone index instance
 * Reads PINECONE_API_KEY and PINECONE_INDEX environment variables
 */
export function getPineconeIndex(): Index {
  if (pineconeIndex) {
    return pineconeIndex;
  }

  const apiKey = process.env.PINECONE_API_KEY;
  const indexName = process.env.PINECONE_INDEX;

  if (!apiKey) {
    throw new Error('PINECONE_API_KEY is not configured in environment variables');
  }

  if (!indexName) {
    throw new Error('PINECONE_INDEX is not configured in environment variables');
  }

  const pinecone = new Pinecone({
    apiKey,
  });

  pineconeIndex = pinecone.Index(indexName);
  return pineconeIndex;
}

/**
 * Deletes all vectors related to a specific fileId in the caseId namespace
 */
export async function deletePineconeVectorsByFileId(
  caseId: string,
  fileId: string,
): Promise<void> {
  try {
    // Check if Pinecone is configured
    if (!process.env.PINECONE_API_KEY || !process.env.PINECONE_INDEX) {
      console.warn('[Pinecone Delete] Pinecone not configured, skipping deletion');
      return;
    }

    const index = getPineconeIndex();

    // Since Pinecone doesn't support delete by filter directly,
    // we need to query to find all vectors of the fileId
    // and then delete by IDs
    const queryResponse = await index.namespace(caseId).query({
      vector: new Array(1536).fill(0), // Zero vector to search all
      topK: 10000, // High limit to get all vectors from namespace
      includeMetadata: true,
      filter: {
        fileId: { $eq: fileId },
      },
    });

    if (!queryResponse.matches || queryResponse.matches.length === 0) {
      console.log(`[Pinecone Delete] No vectors found for fileId: ${fileId}`);
      return;
    }

    // Extracts IDs from found vectors
    const vectorIds = queryResponse.matches.map(match => match.id);

    console.log(`[Pinecone Delete] Deleting ${vectorIds.length} vectors for fileId: ${fileId}`);

    // Deletes vectors in batches
    const batchSize = 100;
    for (let i = 0; i < vectorIds.length; i += batchSize) {
      const batch = vectorIds.slice(i, i + batchSize);
      await index.namespace(caseId).deleteMany(batch);
    }

    console.log(`[Pinecone Delete] ${vectorIds.length} vectors deleted successfully for fileId: ${fileId}`);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error(`[Pinecone Delete] Error deleting vectors for fileId ${fileId}:`, errorMessage);
    // Doesn't throw error to not break main deletion flow
  }
}

