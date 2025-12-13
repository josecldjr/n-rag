import { FileList, FileDetail } from '../types/File';

// Base API URL, use environment variable if available
const BASE_URL = process.env.REACT_APP_API_URL ?? 'http://localhost:3001';

export interface UploadFileParams {
  caseId: string;
  file: File;
  fileName?: string;
  contentType?: string;
}

export async function uploadFile({ caseId, file, fileName, contentType }: UploadFileParams): Promise<FileDetail> {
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
    // Don't set Content-Type here, browser will set it automatically with boundary
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: 'Error uploading file' }));
    throw new Error(errorData.message || `Request error: ${response.status}`);
  }

  return (await response.json()) as FileDetail;
}

export async function getFilesByCase(caseId: string): Promise<FileList[]> {
  const response = await fetch(`${BASE_URL}/cases/${caseId}/files`, {
    cache: 'no-store',
    headers: {
      'Cache-Control': 'no-cache',
    },
  });

  if (!response.ok) {
    throw new Error(`Request error: ${response.status}`);
  }

  return (await response.json()) as FileList[];
}

export async function getFileById(caseId: string, fileId: string): Promise<FileDetail> {
  const response = await fetch(`${BASE_URL}/cases/${caseId}/files/${fileId}`, {
    cache: 'no-store',
    headers: {
      'Cache-Control': 'no-cache',
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: 'Error fetching file' }));
    throw new Error(errorData.message || `Request error: ${response.status}`);
  }

  return (await response.json()) as FileDetail;
}

export async function deleteFile(caseId: string, fileId: string): Promise<FileDetail> {
  const response = await fetch(`${BASE_URL}/cases/${caseId}/files/${fileId}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: 'Error deleting file' }));
    throw new Error(errorData.message || `Request error: ${response.status}`);
  }

  return (await response.json()) as FileDetail;
}

