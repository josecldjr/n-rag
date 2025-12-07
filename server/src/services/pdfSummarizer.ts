import { HumanMessage } from '@langchain/core/messages';
import { z } from 'zod';
import { createLLMModel, limitTextToMaxChars } from '../utils/llmUtils';
import { buildSummarizePrompt } from '../prompts/pdfPrompts';

const MAX_CHARS = 5000;

/**
 * Schema Zod para validação da resposta do LLM
 */
const SummarizeResponseSchema = z.object({
  summary: z.string().describe('Resumo conciso do documento (máximo 200 palavras)'),
  suggestedName: z
    .string()
    .nullable()
    .describe('Sugestão de nome descritivo para o arquivo, ou null se o nome atual for adequado'),
  shouldUpdateName: z
    .boolean()
    .describe('Indica se o nome atual deve ser atualizado com a sugestão'),
});

export type SummarizeResponse = z.infer<typeof SummarizeResponseSchema>;

export interface SummarizeResult {
  summary: string;
  suggestedName: string | null;
}

/**
 * Gera resumo e sugestão de nome usando LangChain structured output
 */
async function generateSummaryWithLLM(
  prompt: string,
  apiKey: string,
): Promise<SummarizeResponse> {
  const model = createLLMModel(apiKey);
  
  // Usa withStructuredOutput para garantir resposta estruturada
  const structuredModel = model.withStructuredOutput(SummarizeResponseSchema, {
    name: 'summarize_pdf_response',
  });
  
  // Invoca o modelo com structured output
  const response = await structuredModel.invoke([new HumanMessage(prompt)]);
  
  return response;
}

/**
 * Valida e normaliza a resposta do LLM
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
 * Gera resumo e sugestão de nome para um PDF usando LLM com LangChain
 */
export async function summarizePdf(
  pagesText: { [key: number]: string },
  currentFileName: string,
  fileId: string,
): Promise<SummarizeResult> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    console.warn('[PDF Summarizer] OPENAI_API_KEY não configurada, pulando sumarização');
    return {
      summary: '',
      suggestedName: null,
    };
  }

  try {
    console.log(`[PDF Summarizer] Gerando resumo e sugestão de nome para arquivo ${fileId}`);

    // Limita o texto a ~5000 caracteres
    const textSample = limitTextToMaxChars(pagesText, MAX_CHARS);

    if (!textSample) {
      console.warn('[PDF Summarizer] Nenhum texto encontrado para sumarização');
      return {
        summary: '',
        suggestedName: null,
      };
    }

    // Constrói o prompt
    const prompt = buildSummarizePrompt(textSample, currentFileName);

    // Gera resposta usando LangChain structured output
    const response = await generateSummaryWithLLM(prompt, apiKey);

    // Normaliza a resposta
    const result = normalizeSummarizeResponse(response);

    console.log(
      `[PDF Summarizer] Resumo gerado com sucesso. Sugestão de nome: ${result.suggestedName || 'nenhuma'}`,
    );

    return result;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
    console.error(`[PDF Summarizer] Erro ao gerar resumo com LLM:`, errorMessage);
    
    // Retorna valores padrão em caso de erro (não quebra o processamento)
    return {
      summary: '',
      suggestedName: null,
    };
  }
}

