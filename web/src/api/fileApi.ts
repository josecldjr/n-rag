import { File as FileType } from '../types/File';

// URL base da API, usar variável de ambiente se disponível
const BASE_URL = process.env.REACT_APP_API_URL ?? 'http://localhost:3001';

export interface UploadFileParams {
  caseId: string;
  file: File;
  fileName?: string;
  contentType?: string;
}

export async function uploadFile({ caseId, file, fileName, contentType }: UploadFileParams): Promise<FileType> {
  const formData = new FormData();
  formData.append('file', file);
  if (fileName) {
    formData.append('fileName', fileName);
  }
  if (contentType) {
    formData.append('contentType', contentType);
  }

  const response = await fetch(`${BASE_URL}/cases/${caseId}/files`, {
    method: 'POST',
    body: formData,
    // Não definir Content-Type aqui, o browser vai definir automaticamente com boundary
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: 'Erro ao fazer upload do arquivo' }));
    throw new Error(errorData.message || `Erro na requisição: ${response.status}`);
  }

  return (await response.json()) as FileType;
}

export async function getFilesByCase(caseId: string): Promise<FileType[]> {
  const response = await fetch(`${BASE_URL}/cases/${caseId}/files`, {
    cache: 'no-store',
    headers: {
      'Cache-Control': 'no-cache',
    },
  });

  if (!response.ok) {
    throw new Error(`Erro na requisição: ${response.status}`);
  }

  return (await response.json()) as FileType[];
}

