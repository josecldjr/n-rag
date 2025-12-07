export interface File {
  id: string;
  name: string;
  suggestedName: string;
  content: string;
  summary: string | null;
  createdAt: Date;
  updatedAt: Date;
  caseId: string;
  metadata: FileMetadata | null;
  type: FileType;
}

export interface FileMetadata {
  pageCount: number;
  pages: {
    [key:number]: string
  }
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
