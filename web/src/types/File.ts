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

export interface File {
  id: string;
  name: string;
  suggestedName: string;
  content: string;
  summary: string;
  createdAt: string;
  updatedAt: string;
  caseId: string;
  processingData: ProcessingData;
}

