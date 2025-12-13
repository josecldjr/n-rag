import { ChatOpenAI } from '@langchain/openai';

/**
 * Creates LLM model instance
 * Reads API key directly from OPENAI_API_KEY environment variable
 */
export function createLLMModel(): ChatOpenAI {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY is not configured in environment variables');
  }

  return new ChatOpenAI({
    modelName: 'gpt-4o-mini',
    temperature: 0.7,
    openAIApiKey: apiKey,
  });
}

/**
 * Limits page text to a maximum number of characters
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
      textSample += `\n\n--- Page ${pageNum} ---\n${pageText}`;
    } else {
      const remainingChars = maxChars - currentLength;
      if (remainingChars > 100) {
        textSample += `\n\n--- Page ${pageNum} (partial) ---\n${pageText.substring(0, remainingChars)}`;
      }
      break;
    }
  }

  return textSample.trim();
}

