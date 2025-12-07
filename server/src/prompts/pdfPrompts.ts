/**
 * Constrói o prompt para análise do PDF
 */
export function buildSummarizePrompt(
  textSample: string,
  currentFileName: string,
): string {
  return `
  I want you to summarize the following PDF content.
  You must analyze the following PDF content and provide:

  1. A summary of the document (maximum 200 words)
  2. A suggested descriptive name for the file (if the current name is not appropriate)
  3. Indicate if the current name "${currentFileName}" corresponds to the content
 

Conteúdo do PDF:
${textSample}`;
}

