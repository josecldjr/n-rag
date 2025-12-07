import { ChatOpenAI } from '@langchain/openai';

/**
 * Cria instância do modelo LLM
 * Lê a API key diretamente da variável de ambiente OPENAI_API_KEY
 */
export function createLLMModel(): ChatOpenAI {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY não está configurada nas variáveis de ambiente');
  }

  return new ChatOpenAI({
    modelName: 'gpt-4o-mini',
    temperature: 0.7,
    openAIApiKey: apiKey,
  });
}

/**
 * Limita o texto das páginas a um máximo de caracteres
 */
export function limitTextToMaxChars(
  pagesText: { [key: number]: string },
  maxChars: number,
): string {
  let textSample = '';
  const pageNumbers = Object.keys(pagesText)
    .map(Number)
    .sort((a, b) => a - b);

  for (const pageNum of pageNumbers) {
    const pageText = pagesText[pageNum] || '';
    const currentLength = textSample.length;
    const pageTextLength = pageText.length;

    if (currentLength + pageTextLength <= maxChars) {
      textSample += `\n\n--- Página ${pageNum} ---\n${pageText}`;
    } else {
      const remainingChars = maxChars - currentLength;
      if (remainingChars > 100) {
        textSample += `\n\n--- Página ${pageNum} (parcial) ---\n${pageText.substring(0, remainingChars)}`;
      }
      break;
    }
  }

  return textSample.trim();
}

