import { Case } from '../types/Case';

// URL base da API, usar variável de ambiente se disponível
const BASE_URL = process.env.REACT_APP_API_URL ?? 'http://localhost:3001';

// Função utilitária para lidar com erros
async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    // Desabilita cache para evitar respostas 304 Not Modified
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-cache',
    },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`Erro na requisição: ${response.status}`);
  }

  return (await response.json()) as T;
}

export async function listCases(): Promise<Case[]> {
  return request<Case[]>('/cases');
}

export async function getCase(id: string): Promise<Case> {
  return request<Case>(`/cases/${id}`);
}

export async function createCase(data: Omit<Case, 'id'>): Promise<Case> {
  return request<Case>('/cases', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateCase(id: string, data: Partial<Case>): Promise<Case> {
  return request<Case>(`/cases/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}
