import { inject, injectable } from 'inversify';
import { File, FileType, ProcessingStatus } from '../../entities/file';
import { FileRepository } from '../../repositories/fileRepository';
import { CaseRepository } from '../../repositories/caseRepository';
import { IFileStorage } from '../../interfaces/fileStorage';
import { addFileProcessingJob } from '../../queues/fileProcessingQueue';
import { TYPES } from '../../container/types';
import { EventEmitterService } from '../../services/eventEmitterService';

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
    @inject(TYPES.EventEmitterService)
    private readonly eventEmitter: EventEmitterService,
  ) {}

  async execute(input: UploadFileInput): Promise<File> {
    const { caseId, file, fileName, contentType } = input;

    // Check if the case exists
    const caseData = await this.caseRepository.findById(caseId);
    if (!caseData) {
      throw new Error('Case not found');
    }

    // Upload file to storage (S3)
    const storageKey = await this.fileStorage.uploadFile(file, fileName, contentType);

    // Read file content to store in database
    // For text files, we can read directly
    // For other types, we can store only the reference
    let fileContent = '';
    let summary = '';

    try {
      // Try to read as text if it's a text type
      if (contentType?.startsWith('text/') || contentType === 'application/json') {
        fileContent = file.toString('utf-8');
        // Generate a simple summary (first 200 characters)
        summary = fileContent.substring(0, 200).replace(/\n/g, ' ').trim();
      } else {
        // For binary files, store only the reference
        fileContent = `[Binary file: ${fileName}]`;
        summary = `File ${fileName} stored at ${storageKey}`;
      }
    } catch (error) {
      // If can't read as text, treat as binary
      fileContent = `[Binary file: ${fileName}]`;
      summary = `File ${fileName} stored at ${storageKey}`;
    }

    // Define file type based on contentType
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

    // Create file record in database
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

    // Add job to file processing queue
    try {
      await addFileProcessingJob({
        fileId: newFile.id,
        caseId,
        fileType,
        filePath: storageKey,
      });
      console.log(`[UploadFileUseCase] Job added to queue for file: ${fileName}`);
    } catch (error) {
      // Log error but don't fail the upload
      console.error(`[UploadFileUseCase] Error adding job to queue:`, error);
    }

    // Emit file created event
    this.eventEmitter.emitFileCreated(newFile);

    return newFile;
  }
}

