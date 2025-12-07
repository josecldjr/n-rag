import { PDFDocument } from 'pdf-lib';

/**
 * Carrega a classe PDFParse do módulo pdf-parse
 */
function loadPdfParse() {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const pdfParseModule = require('pdf-parse');
    
    if (!pdfParseModule.PDFParse) {
      throw new Error('PDFParse não encontrado no módulo pdf-parse');
    }
    
    if (typeof pdfParseModule.PDFParse !== 'function') {
      throw new Error('PDFParse não é uma classe válida');
    }
    
    return pdfParseModule.PDFParse;
  } catch (error) {
    console.error('[PDF Extractor] Erro ao carregar pdf-parse:', error);
    throw new Error('Falha ao carregar módulo pdf-parse. Verifique se está instalado.');
  }
}

const PDFParse = loadPdfParse();

export interface ExtractedPdfData {
  pageCount: number;
  pages: { [key: number]: string };
}

/**
 * Extrai texto de páginas usando pdf-parse
 */
async function extractTextWithPdfParse(
  pdfBytes: Buffer,
): Promise<{ pageCount: number; pagesText: { [key: number]: string } }> {
  const pagesText: { [key: number]: string } = {};
  
  const pdfParser = new PDFParse({
    data: pdfBytes,
  });
  
  const textResult = await pdfParser.getText();
  
  if (!textResult || typeof textResult.total !== 'number') {
    throw new Error('pdf-parse retornou resultado inválido');
  }
  
  const pageCount = textResult.total;
  
  if (pageCount <= 0) {
    throw new Error(`Número de páginas inválido: ${pageCount}`);
  }
  
  // Extrai o texto de cada página
  if (textResult.pages && Array.isArray(textResult.pages)) {
    for (const page of textResult.pages) {
      if (page.num && page.text !== undefined) {
        pagesText[page.num] = page.text.trim();
      }
    }
  }
  
  // Se não conseguiu extrair por páginas, usa o método getPageText
  if (Object.keys(pagesText).length === 0 && textResult.getPageText) {
    console.log('[PDF Extractor] Extraindo texto página por página usando getPageText');
    for (let i = 1; i <= pageCount; i++) {
      try {
        const pageText = textResult.getPageText(i);
        if (pageText !== undefined) {
          pagesText[i] = pageText.trim();
        }
      } catch (error) {
        console.warn(`[PDF Extractor] Erro ao extrair texto da página ${i}:`, error);
        pagesText[i] = '';
      }
    }
  }
  
  // Se ainda não conseguiu, usa o texto completo na primeira página como fallback
  if (Object.keys(pagesText).length === 0 && textResult.text) {
    console.warn('[PDF Extractor] Não foi possível extrair texto por página, usando texto completo');
    pagesText[1] = textResult.text.trim();
  }
  
  await pdfParser.destroy();
  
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

