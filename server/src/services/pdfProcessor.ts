import { PDFDocument } from 'pdf-lib';
import { container } from '../container/inversify.config';
import { TYPES } from '../container/types';
import { FileRepository } from '../repositories/fileRepository';
import { FileMetadata } from '../entities/file';
import { IFileStorage } from '../interfaces/fileStorage';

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
    console.error('[PDF Processor] Erro ao carregar pdf-parse:', error);
    throw new Error('Falha ao carregar módulo pdf-parse. Verifique se está instalado.');
  }
}

const PDFParse = loadPdfParse();

/**
 * Processa um PDF a partir de um caminho no storage,
 * extrai o número de páginas e o texto de cada página,
 * e salva essas informações no metadata do File.
 */
export async function processPdfAndSaveMetadata(
  fileId: string,
  filePath: string,
): Promise<void> {
  if (!fileId || !filePath) {
    throw new Error('fileId e filePath são obrigatórios');
  }

  console.log(`[PDF Processor] Iniciando processamento do arquivo ${fileId}`);

  const fileRepository = container.get<FileRepository>(TYPES.FileRepository);
  const fileStorage = container.get<IFileStorage>(TYPES.FileStorage);

  // Verifica se o arquivo existe no banco
  const file = await fileRepository.findById(fileId);
  if (!file) {
    throw new Error(`Arquivo com ID ${fileId} não encontrado no banco de dados`);
  }

  let pdfBytes: Buffer;
  try {
    console.log(`[PDF Processor] Baixando arquivo do storage: ${filePath}`);
    pdfBytes = await fileStorage.downloadFile(filePath);
    
    if (!pdfBytes || pdfBytes.length === 0) {
      throw new Error('Arquivo baixado está vazio');
    }
    
    console.log(`[PDF Processor] Arquivo baixado com sucesso. Tamanho: ${pdfBytes.length} bytes`);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
    console.error(`[PDF Processor] Erro ao baixar arquivo:`, errorMessage);
    throw new Error(`Falha ao baixar arquivo do storage: ${errorMessage}`);
  }

  // Extrai informações do PDF usando pdf-parse
  let textResult;
  let pageCount = 0;
  const pagesText: { [key: number]: string } = {};
  
  try {
    console.log('[PDF Processor] Extraindo texto e informações do PDF com pdf-parse');
    
    // Cria uma instância do PDFParse com os dados do PDF
    const pdfParser = new PDFParse({
      data: pdfBytes,
    });
    
    // Extrai o texto de todas as páginas
    textResult = await pdfParser.getText();
    
    if (!textResult || typeof textResult.total !== 'number') {
      throw new Error('pdf-parse retornou resultado inválido');
    }
    
    pageCount = textResult.total;
    
    if (pageCount <= 0) {
      throw new Error(`Número de páginas inválido: ${pageCount}`);
    }
    
    console.log(`[PDF Processor] PDF parseado com sucesso. Páginas: ${pageCount}`);
    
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
      console.log('[PDF Processor] Extraindo texto página por página usando getPageText');
      for (let i = 1; i <= pageCount; i++) {
        try {
          const pageText = textResult.getPageText(i);
          if (pageText !== undefined) {
            pagesText[i] = pageText.trim();
          }
        } catch (error) {
          console.warn(`[PDF Processor] Erro ao extrair texto da página ${i}:`, error);
          pagesText[i] = '';
        }
      }
    }
    
    // Se ainda não conseguiu, usa o texto completo na primeira página como fallback
    if (Object.keys(pagesText).length === 0 && textResult.text) {
      console.warn('[PDF Processor] Não foi possível extrair texto por página, usando texto completo');
      pagesText[1] = textResult.text.trim();
    }
    
    console.log(`[PDF Processor] Texto extraído de ${Object.keys(pagesText).length} páginas`);
    
    // Limpa recursos do parser
    await pdfParser.destroy();
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
    console.error(`[PDF Processor] Erro ao parsear PDF:`, errorMessage);
    
    // Tenta validar com pdf-lib como fallback
    try {
      console.log('[PDF Processor] Tentando validar com pdf-lib como fallback');
      const pdfDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
      pageCount = pdfDoc.getPageCount();
      
      if (pageCount > 0) {
        console.log(`[PDF Processor] pdf-lib encontrou ${pageCount} páginas`);
        // Coloca texto vazio para cada página já que não conseguimos extrair
        for (let i = 1; i <= pageCount; i++) {
          pagesText[i] = '';
        }
      } else {
        throw new Error('pdf-lib também retornou número de páginas inválido');
      }
    } catch (fallbackError) {
      console.error(`[PDF Processor] Fallback com pdf-lib também falhou:`, fallbackError);
      throw new Error(`Falha ao processar PDF: ${errorMessage}`);
    }
  }

  if (pageCount <= 0) {
    throw new Error(`Número de páginas inválido: ${pageCount}`);
  }

  // Prepara o novo metadata
  const currentMetadata: FileMetadata | null = file.metadata;

  const newMetadata: FileMetadata = {
    pageCount,
    pages: {
      ...(currentMetadata?.pages ?? {}),
      ...pagesText,
    },
  };

  // Atualiza o metadata no banco
  try {
    console.log(`[PDF Processor] Salvando metadata no banco de dados`);
    await fileRepository.updateMetadata(fileId, newMetadata);
    console.log(`[PDF Processor] Processamento concluído com sucesso para arquivo ${fileId}`);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
    console.error(`[PDF Processor] Erro ao salvar metadata:`, errorMessage);
    throw new Error(`Falha ao salvar metadata: ${errorMessage}`);
  }
}


