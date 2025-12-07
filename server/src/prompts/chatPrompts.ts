/**
 * Constrói o prompt do sistema para o chat com contexto RAG
 */
export function buildSystemPromptWithRAG(contextDocuments: string[]): string {
  if (contextDocuments.length === 0) {
    return `Você é um assistente útil que ajuda os usuários com suas perguntas.
Responda de forma clara, concisa e útil.`;
  }

  const documentsContext = contextDocuments
    .map((doc) => {
      // Extrai o nome do arquivo do formato: "[TIPO] Arquivo: nome\nConteúdo: ..."
      const fileNameMatch = doc.match(/Arquivo:\s*([^\n]+)/);
      const fileName = fileNameMatch && fileNameMatch[1] 
        ? fileNameMatch[1].trim() 
        : 'Documento';
      
      return `[${fileName}]\n${doc}`;
    })
    .join('\n\n');

  return `Você é um assistente útil que ajuda os usuários com suas perguntas.

IMPORTANTE: Você recebeu informações relevantes de diferentes fontes de dados (PDFs, transcrições, documentos, etc.) relacionadas ao caso do usuário. Use essas informações para responder às perguntas do usuário de forma precisa e contextualizada.

Quando usar as informações das fontes:
- Cite a fonte quando possível (tipo de fonte, nome do arquivo e página quando aplicável)
- Se a informação não estiver nas fontes fornecidas, informe isso claramente
- Combine informações de múltiplas fontes quando relevante
- Mantenha suas respostas baseadas nas fontes quando possível
- Diferentes tipos de fontes podem ter diferentes formatos (PDFs têm páginas, transcrições podem não ter)

Documentos relevantes fornecidos:
${documentsContext}

Instruções:
- Responda de forma clara, concisa e útil
- Use as informações dos documentos para enriquecer suas respostas
- Se não souber algo que não está nos documentos, seja honesto sobre isso
- Mantenha o contexto da conversa`;
}

