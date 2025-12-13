import { PDFDocument } from 'pdf-lib';

/**
 * Lazy loads pdf-parse function from module (only when needed)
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
      throw new Error(`pdf-parse is not a valid function. Received type: ${typeof pdfParseModule}`);
    }
    
    pdfParseCache = pdfParseModule;
    // TypeScript cannot infer that pdfParseCache is not null here
    // but we know it is because we just assigned it
    return pdfParseCache as (buffer: Buffer) => Promise<any>;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('[PDF Extractor] Error loading pdf-parse:', errorMessage);
    console.error('[PDF Extractor] Stack:', error instanceof Error ? error.stack : 'N/A');
    throw new Error(`Failed to load pdf-parse module. Please check if it is installed. Error: ${errorMessage}`);
  }
}

export interface ExtractedPdfData {
  pageCount: number;
  pages: { [key: number]: string };
}

/**
 * Extracts text from pages using pdf-parse
 * Note: pdf-parse does not extract text per page individually.
 * It returns all text at once along with the page count.
 */
async function extractTextWithPdfParse(
  pdfBytes: Buffer,
): Promise<{ pageCount: number; pagesText: { [key: number]: string } }> {
  const pagesText: { [key: number]: string } = {};
  
  // Lazy load pdf-parse
  const pdfParse = loadPdfParse();
  
  // Use correct pdf-parse API
  const data = await pdfParse(pdfBytes);
  
  if (!data || typeof data.numpages !== 'number') {
    throw new Error('pdf-parse returned invalid result');
  }
  
  const pageCount = data.numpages;
  
  if (pageCount <= 0) {
    throw new Error(`Invalid page count: ${pageCount}`);
  }
  
  // pdf-parse does not extract text per page individually
  // It returns all text at once in the 'text' property
  // We'll divide the text equally among pages as an approximation
  const fullText = data.text || '';
  
  if (fullText.trim().length > 0) {
    // Divide text into equal parts for each page
    const textLength = fullText.length;
    const charsPerPage = Math.ceil(textLength / pageCount);
    
    for (let i = 1; i <= pageCount; i++) {
      const start = (i - 1) * charsPerPage;
      const end = i === pageCount ? textLength : i * charsPerPage;
      pagesText[i] = fullText.substring(start, end).trim();
    }
  } else {
    // If there's no text, create empty pages
    for (let i = 1; i <= pageCount; i++) {
      pagesText[i] = '';
    }
  }
  
  return { pageCount, pagesText };
}

/**
 * Validates page count using pdf-lib as fallback
 */
async function validatePageCountWithPdfLib(
  pdfBytes: Buffer,
): Promise<number> {
  const pdfDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
  const pageCount = pdfDoc.getPageCount();
  
  if (pageCount <= 0) {
    throw new Error('pdf-lib also returned invalid page count');
  }
  
  return pageCount;
}

/**
 * Extracts text and information from a PDF from file bytes
 */
export async function extractPdfData(pdfBytes: Buffer): Promise<ExtractedPdfData> {
  let pageCount = 0;
  let pagesText: { [key: number]: string } = {};
  
  try {
    console.log('[PDF Extractor] Extracting text and information from PDF with pdf-parse');
    
    const result = await extractTextWithPdfParse(pdfBytes);
    pageCount = result.pageCount;
    pagesText = result.pagesText;
    
    console.log(`[PDF Extractor] PDF parsed successfully. Pages: ${pageCount}`);
    console.log(`[PDF Extractor] Text extracted from ${Object.keys(pagesText).length} pages`);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error(`[PDF Extractor] Error parsing PDF:`, errorMessage);
    
    // Try to validate with pdf-lib as fallback
    try {
      console.log('[PDF Extractor] Trying to validate with pdf-lib as fallback');
      pageCount = await validatePageCountWithPdfLib(pdfBytes);
      
      console.log(`[PDF Extractor] pdf-lib found ${pageCount} pages`);
      // Put empty text for each page since we couldn't extract
      for (let i = 1; i <= pageCount; i++) {
        pagesText[i] = '';
      }
    } catch (fallbackError) {
      console.error(`[PDF Extractor] Fallback with pdf-lib also failed:`, fallbackError);
      throw new Error(`Failed to process PDF: ${errorMessage}`);
    }
  }

  if (pageCount <= 0) {
    throw new Error(`Invalid page count: ${pageCount}`);
  }

  return {
    pageCount,
    pages: pagesText,
  };
}

