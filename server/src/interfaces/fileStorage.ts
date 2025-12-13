/**
 * Interface for file storage
 * Allows different implementations (S3, local, etc.)
 */
export interface IFileStorage {
  /**
   * Uploads a file
   * @param file Buffer or stream of the file
   * @param fileName File name
   * @param contentType MIME type of the file (optional)
   * @returns URL or path of the stored file
   */
  uploadFile(
    file: Buffer | Uint8Array,
    fileName: string,
    contentType?: string,
  ): Promise<string>;

  /**
   * Downloads a file
   * @param filePath Path or key of the file
   * @returns Buffer with file content
   */
  downloadFile(filePath: string): Promise<Buffer>;

  /**
   * Deletes a file
   * @param filePath Path or key of the file
   */
  deleteFile(filePath: string): Promise<void>;

  /**
   * Checks if a file exists
   * @param filePath Path or key of the file
   * @returns true if file exists, false otherwise
   */
  fileExists(filePath: string): Promise<boolean>;

  /**
   * Gets the public URL of a file (if applicable)
   * @param filePath Path or key of the file
   * @returns Public URL of the file or null if not available
   */
  getFileUrl(filePath: string): Promise<string | null>;
}

