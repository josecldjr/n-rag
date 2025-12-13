import { PDFDocument } from 'pdf-lib';

/**
 * Carrega a função pdf-parse do módulo de forma lazy (somente quando necessário)
 */
let pdfParseCache: ((buffer: Buffer) => Promise<any>) | null = null;

function loadPdfParse(): (buffer: Buffer) => Promise<any> {
  if (pdfParseCache) {
    return pdfParseCache;
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const pdfParseModule = require('pdf-parse');
    
    if (typeof pdfParseModule !== 'function') {
      throw new Error(`pdf-parse não é uma função válida. Tipo recebido: ${typeof pdfParseModule}`);
    }
    
    pdfParseCache = pdfParseModule;
    // TypeScript não consegue inferir que pdfParseCache não é null aqui
    // mas sabemos que é porque acabamos de atribuir
    return pdfParseCache as (buffer: Buffer) => Promise<any>;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('[PDF Extractor] Erro ao carregar pdf-parse:', errorMessage);
    console.error('[PDF Extractor] Stack:', error instanceof Error ? error.stack : 'N/A');
    throw new Error(`Falha ao carregar módulo pdf-parse. Verifique se está instalado. Erro: ${errorMessage}`);
  }
}

export interface ExtractedPdfData {
  pageCount: number;
  pages: { [key: number]: string };
}

/**
 * Extrai texto de páginas usando pdf-parse
 * Nota: pdf-parse não extrai texto por página individualmente.
 * Ele retorna todo o texto de uma vez junto com o número de páginas.
 */
async function extractTextWithPdfParse(
  pdfBytes: Buffer,
): Promise<{ pageCount: number; pagesText: { [key: number]: string } }> {
  const pagesText: { [key: number]: string } = {};
  
  // Carrega pdf-parse de forma lazy
  const pdfParse = loadPdfParse();
  
  // Usa a API correta do pdf-parse
  const data = await pdfParse(pdfBytes);
  
  if (!data || typeof data.numpages !== 'number') {
    throw new Error('pdf-parse retornou resultado inválido');
  }
  
  const pageCount = data.numpages;
  
  if (pageCount <= 0) {
    throw new Error(`Número de páginas inválido: ${pageCount}`);
  }
  
  // pdf-parse não extrai texto por página individualmente
  // Ele retorna todo o texto de uma vez na propriedade 'text'
  // Vamos dividir o texto igualmente entre as páginas como aproximação
  const fullText = data.text || '';
  
  if (fullText.trim().length > 0) {
    // Divide o texto em partes iguais para cada página
    const textLength = fullText.length;
    const charsPerPage = Math.ceil(textLength / pageCount);
    
    for (let i = 1; i <= pageCount; i++) {
      const start = (i - 1) * charsPerPage;
      const end = i === pageCount ? textLength : i * charsPerPage;
      pagesText[i] = fullText.substring(start, end).trim();
    }
  } else {
    // Se não há texto, cria páginas vazias
    for (let i = 1; i <= pageCount; i++) {
      pagesText[i] = '';
    }
  }
  
  return { pageCount, pagesText };
}

/**
 * Valida número de páginas usando pdf-lib como fallback
 */
async function validatePageCountWithPdfLib(
  pdfBytes: Buffer,
): Promise<number> {
  const pdfDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
  const pageCount = pdfDoc.getPageCount();
  
  if (pageCount <= 0) {
    throw new Error('pdf-lib também retornou número de páginas inválido');
  }
  
  return pageCount;
}

/**
 * Extrai texto e informações de um PDF a partir dos bytes do arquivo
 */
export async function extractPdfData(pdfBytes: Buffer): Promise<ExtractedPdfData> {
  let pageCount = 0;
  let pagesText: { [key: number]: string } = {};
  
  try {
    console.log('[PDF Extractor] Extraindo texto e informações do PDF com pdf-parse');
    
    const result = await extractTextWithPdfParse(pdfBytes);
    pageCount = result.pageCount;
    pagesText = result.pagesText;
    
    console.log(`[PDF Extractor] PDF parseado com sucesso. Páginas: ${pageCount}`);
    console.log(`[PDF Extractor] Texto extraído de ${Object.keys(pagesText).length} páginas`);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
    console.error(`[PDF Extractor] Erro ao parsear PDF:`, errorMessage);
    
    // Tenta validar com pdf-lib como fallback
    try {
      console.log('[PDF Extractor] Tentando validar com pdf-lib como fallback');
      pageCount = await validatePageCountWithPdfLib(pdfBytes);
      
      console.log(`[PDF Extractor] pdf-lib encontrou ${pageCount} páginas`);
      // Coloca texto vazio para cada página já que não conseguimos extrair
      for (let i = 1; i <= pageCount; i++) {
        pagesText[i] = '';
      }
    } catch (fallbackError) {
      console.error(`[PDF Extractor] Fallback com pdf-lib também falhou:`, fallbackError);
      throw new Error(`Falha ao processar PDF: ${errorMessage}`);
    }
  }

  if (pageCount <= 0) {
    throw new Error(`Número de páginas inválido: ${pageCount}`);
  }

  return {
    pageCount,
    pages: pagesText,
  };
}

