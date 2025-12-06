/**
 * Interface para armazenamento de arquivos
 * Permite diferentes implementações (S3, local, etc.)
 */
export interface IFileStorage {
  /**
   * Faz upload de um arquivo
   * @param file Buffer ou stream do arquivo
   * @param fileName Nome do arquivo
   * @param contentType Tipo MIME do arquivo (opcional)
   * @returns URL ou caminho do arquivo armazenado
   */
  uploadFile(
    file: Buffer | Uint8Array,
    fileName: string,
    contentType?: string,
  ): Promise<string>;

  /**
   * Faz download de um arquivo
   * @param filePath Caminho ou chave do arquivo
   * @returns Buffer com o conteúdo do arquivo
   */
  downloadFile(filePath: string): Promise<Buffer>;

  /**
   * Deleta um arquivo
   * @param filePath Caminho ou chave do arquivo
   */
  deleteFile(filePath: string): Promise<void>;

  /**
   * Verifica se um arquivo existe
   * @param filePath Caminho ou chave do arquivo
   * @returns true se o arquivo existe, false caso contrário
   */
  fileExists(filePath: string): Promise<boolean>;

  /**
   * Obtém a URL pública de um arquivo (se aplicável)
   * @param filePath Caminho ou chave do arquivo
   * @returns URL pública do arquivo ou null se não disponível
   */
  getFileUrl(filePath: string): Promise<string | null>;
}

