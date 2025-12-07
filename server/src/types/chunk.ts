export enum SourceType {
  PDF = 'PDF',
  TRANSCRIPTION = 'TRANSCRIPTION',
  OTHER = 'OTHER',
}

export interface ChunkWithMetadata {
  content: string;
  page: number | null; // null para fontes sem páginas (ex: transcrições)
  chunkIndex: number;
  fileId: string;
  fileName: string;
  caseId: string;
  sourceType: SourceType;
}

