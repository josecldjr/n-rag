import { inject, injectable } from 'inversify';
import { File, FileType, ProcessingStatus } from '../../entities/file';
import { FileRepository } from '../../repositories/fileRepository';
import { CaseRepository } from '../../repositories/caseRepository';
import { IFileStorage } from '../../interfaces/fileStorage';
import { addFileProcessingJob } from '../../queues/fileProcessingQueue';
import { TYPES } from '../../container/types';

export interface UploadFileInput {
  caseId: string;
  file: Buffer | Uint8Array;
  fileName: string;
  contentType?: string;
}

@injectable()
export class UploadFileUseCase {
  constructor(
    @inject(TYPES.FileRepository)
    private readonly fileRepository: FileRepository,
    @inject(TYPES.CaseRepository)
    private readonly caseRepository: CaseRepository,
    @inject(TYPES.FileStorage)
    private readonly fileStorage: IFileStorage,
  ) {}

  async execute(input: UploadFileInput): Promise<File> {
    const { caseId, file, fileName, contentType } = input;

    // Verifica se o case existe
    const caseData = await this.caseRepository.findById(caseId);
    if (!caseData) {
      throw new Error('Case não encontrado');
    }

    // Faz upload do arquivo para o storage (S3)
    const storageKey = await this.fileStorage.uploadFile(file, fileName, contentType);

    // Lê o conteúdo do arquivo para armazenar no banco
    // Para arquivos de texto, podemos ler diretamente
    // Para outros tipos, podemos armazenar apenas a referência
    let fileContent = '';
    let summary = '';

    try {
      // Tenta ler como texto se for um tipo de texto
      if (contentType?.startsWith('text/') || contentType === 'application/json') {
        fileContent = file.toString('utf-8');
        // Gera um resumo simples (primeiras 200 caracteres)
        summary = fileContent.substring(0, 200).replace(/\n/g, ' ').trim();
      } else {
        // Para arquivos binários, armazena apenas a referência
        fileContent = `[Arquivo binário: ${fileName}]`;
        summary = `Arquivo ${fileName} armazenado em ${storageKey}`;
      }
    } catch (error) {
      // Se não conseguir ler como texto, trata como binário
      fileContent = `[Arquivo binário: ${fileName}]`;
      summary = `Arquivo ${fileName} armazenado em ${storageKey}`;
    }

    // Define o tipo de arquivo com base no contentType
    const fileType: FileType = (() => {
      if (contentType?.startsWith('text/')) return FileType.TEXT;
      if (contentType === 'application/json') return FileType.TEXT;
      if (contentType === 'application/pdf') return FileType.PDF;
      if (contentType?.startsWith('image/')) return FileType.IMAGE;
      if (contentType?.startsWith('video/')) return FileType.VIDEO;
      if (contentType?.startsWith('audio/')) return FileType.AUDIO;
      if (
        contentType ===
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ) {
        return FileType.DOCUMENT;
      }
      if (
        contentType ===
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      ) {
        return FileType.EXCEL;
      }
      return FileType.OTHER;
    })();

    // Cria o registro do arquivo no banco de dados
    const newFile = await this.fileRepository.create({
      caseId,
      name: fileName,
      suggestedName: '',
      content: fileContent,
      summary,
      type: fileType,
      metadata: {
        pageCount: 0,
        pages: {},
      },
      processingData: {
        status: ProcessingStatus.PENDING,
        progress: 0,
        error: null,
        startedAt: null,
        completedAt: null,
      },
    });

    // Adiciona job na fila de processamento de arquivos
    try {
      await addFileProcessingJob({
        fileId: newFile.id,
        caseId,
        fileType,
        filePath: storageKey,
      });
      console.log(`[UploadFileUseCase] Job adicionado à fila para arquivo: ${fileName}`);
    } catch (error) {
      // Log do erro mas não falha o upload
      console.error(`[UploadFileUseCase] Erro ao adicionar job à fila:`, error);
    }

    return newFile;
  }
}

