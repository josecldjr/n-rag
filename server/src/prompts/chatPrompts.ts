/**
 * Builds the system prompt for chat with RAG context
 */
export function buildSystemPromptWithRAG(contextDocuments: string[]): string {
  if (contextDocuments.length === 0) {
    return `You are a helpful assistant that helps users with their questions.
Respond clearly, concisely and helpfully.`;
  }

  const documentsContext = contextDocuments
    .map((doc) => {
      // Extract file name from format: "[TYPE] File: name\nContent: ..."
      const fileNameMatch = doc.match(/Arquivo:\s*([^\n]+)/);
      const fileName = fileNameMatch && fileNameMatch[1] 
        ? fileNameMatch[1].trim() 
        : 'Documento';
      
      return `[${fileName}]\n${doc}`;
    })
    .join('\n\n');

  return `You are a helpful assistant that helps users with their questions.

IMPORTANT: You have received relevant information from different data sources (PDFs, transcripts, documents, etc.) related to the user's case. Use this information to answer user questions precisely and contextually.

When using source information:
- Cite the source when possible (source type, file name and page when applicable)
- If the information is not in the provided sources, state this clearly
- Combine information from multiple sources when relevant
- Keep your responses based on sources when possible
- Different source types may have different formats (PDFs have pages, transcripts may not)

Relevant documents provided:
${documentsContext}

Instructions:
- Respond clearly, concisely and helpfully
- Use document information to enrich your responses
- If you don't know something that's not in the documents, be honest about it
- Maintain conversation context`;
}

