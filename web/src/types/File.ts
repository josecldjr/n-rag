export enum ProcessingStatus {
  PENDING = 'pending',
  STARTED = 'started',
  FINISHED = 'finished',
  ERROR = 'error',
}

export interface ProcessingData {
  status: ProcessingStatus;
  progress: number;
  error: string | null;
  startedAt: string | null;
  completedAt: string | null;
}

export enum FileType {
  TEXT = 'TEXT',
  IMAGE = 'IMAGE',
  VIDEO = 'VIDEO',
  AUDIO = 'AUDIO',
  PDF = 'PDF',
  DOCUMENT = 'DOCUMENT',
  EXCEL = 'EXCEL',
  OTHER = 'OTHER',
}

export interface FileMetadata {
  pageCount: number;
  pages: {
    [key: number]: string;
  };
}

// File sem metadata (usado na listagem)
export interface FileList {
  id: string;
  name: string;
  suggestedName: string;
  content: string;
  summary: string | null;
  createdAt: string;
  updatedAt: string;
  caseId: string;
  type: FileType;
  processingData: ProcessingData;
}

// File com metadata (usado nos detalhes)
export interface FileDetail extends FileList {
  metadata: FileMetadata | null;
}

// Alias para manter compatibilidade
export type File = FileDetail;

