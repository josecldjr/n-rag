import { HumanMessage } from '@langchain/core/messages';
import { z } from 'zod';
import { createLLMModel, limitTextToMaxChars } from '../utils/llmUtils';
import { buildSummarizePrompt } from '../prompts/pdfPrompts';

const MAX_CHARS = 5000;

/**
 * Zod schema for LLM response validation
 */
const SummarizeResponseSchema = z.object({
  summary: z.string().describe('Concise document summary (max 200 words)'),
  suggestedName: z
    .string()
    .nullable()
    .describe('Descriptive name suggestion for the file, or null if current name is adequate'),
  shouldUpdateName: z
    .boolean()
    .describe('Indicates if the current name should be updated with the suggestion'),
});

export type SummarizeResponse = z.infer<typeof SummarizeResponseSchema>;

export interface SummarizeResult {
  summary: string;
  suggestedName: string | null;
}

/**
 * Generates summary and name suggestion using LangChain structured output
 */
async function generateSummaryWithLLM(
  prompt: string,
): Promise<SummarizeResponse> {
  const model = createLLMModel();
  
  // Uses withStructuredOutput to ensure structured response
  const structuredModel = model.withStructuredOutput(SummarizeResponseSchema, {
    name: 'summarize_pdf_response',
  });
  
  // Invokes model with structured output
  const response = await structuredModel.invoke([new HumanMessage(prompt)]);
  
  return response;
}

/**
 * Validates and normalizes LLM response
 */
function normalizeSummarizeResponse(
  response: SummarizeResponse,
): SummarizeResult {
  return {
    summary: (response.summary || '').trim(),
    suggestedName: response.suggestedName ? response.suggestedName.trim() : null,
  };
}

/**
 * Generates summary and name suggestion for a PDF using LLM with LangChain
 */
export async function summarizePdf(
  pagesText: { [key: number]: string },
  currentFileName: string,
  fileId: string,
): Promise<SummarizeResult> {
  if (!process.env.OPENAI_API_KEY) {
    console.warn('[PDF Summarizer] OPENAI_API_KEY not configured, skipping summarization');
    return {
      summary: '',
      suggestedName: null,
    };
  }

  try {
    console.log(`[PDF Summarizer] Generating summary and name suggestion for file ${fileId}`);

    // Limits text to ~5000 characters
    const textSample = limitTextToMaxChars(pagesText, MAX_CHARS);

    if (!textSample) {
      console.warn('[PDF Summarizer] No text found for summarization');
      return {
        summary: '',
        suggestedName: null,
      };
    }

    // Builds the prompt
    const prompt = buildSummarizePrompt(textSample, currentFileName);

    // Generates response using LangChain structured output
    const response = await generateSummaryWithLLM(prompt);

    // Normalizes the response
    const result = normalizeSummarizeResponse(response);

    console.log(
      `[PDF Summarizer] Summary generated successfully. Name suggestion: ${result.suggestedName || 'none'}`,
    );

    return result;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error(`[PDF Summarizer] Error generating summary with LLM:`, errorMessage);
    
    // Returns default values on error (doesn't break processing)
    return {
      summary: '',
      suggestedName: null,
    };
  }
}

