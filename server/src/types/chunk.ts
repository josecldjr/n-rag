export enum SourceType {
  PDF = 'PDF',
  TRANSCRIPTION = 'TRANSCRIPTION',
  OTHER = 'OTHER',
}

export interface ChunkWithMetadata {
  content: string;
  page: number | null; // null for sources without pages (e.g.: transcriptions)
  chunkIndex: number;
  fileId: string;
  fileName: string;
  caseId: string;
  sourceType: SourceType;
}

