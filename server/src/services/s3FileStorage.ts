import 'dotenv/config';
import { injectable } from 'inversify';
import { randomUUID } from 'crypto';
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand, HeadObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { IFileStorage } from '../interfaces/fileStorage';
@injectable()
export class S3FileStorage implements IFileStorage {
  private readonly s3Client: S3Client;
  private readonly bucketName: string;
  private readonly region: string;

  constructor() {
    this.bucketName = process.env.AWS_S3_BUCKET || '';
    this.region = process.env.AWS_REGION || 'us-east-1';

    if (!this.bucketName) {
      throw new Error('AWS_S3_BUCKET_NAME não está configurado');
    }

    // Constrói configuração do S3Client
    const s3Config: {
      region: string;
      credentials?: { accessKeyId: string; secretAccessKey: string };
    } = {
      region: this.region,
    };

    // Adiciona credenciais apenas se estiverem configuradas
    if (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) {
      s3Config.credentials = {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      };
    }
    // Se não fornecido, usa credenciais padrão do ambiente (IAM role, etc.)

    this.s3Client = new S3Client(s3Config);
  }

  async uploadFile(
    file: Buffer | Uint8Array,
    fileName: string,
    contentType?: string,
  ): Promise<string> {
    const key = this.generateKey(fileName);

    const command = new PutObjectCommand({
      Bucket: this.bucketName,
      Key: key,
      Body: file,
      ContentType: contentType || this.getContentType(fileName),
    });

    await this.s3Client.send(command);

    return key;
  }

  async downloadFile(filePath: string): Promise<Buffer> {
    const command = new GetObjectCommand({
      Bucket: this.bucketName,
      Key: filePath,
    });

    const response = await this.s3Client.send(command);

    if (!response.Body) {
      throw new Error(`Arquivo não encontrado: ${filePath}`);
    }

    // Converte stream para Buffer
    const chunks: Uint8Array[] = [];
    const stream = response.Body as any;

    for await (const chunk of stream) {
      chunks.push(chunk);
    }

    return Buffer.concat(chunks);
  }

  async deleteFile(filePath: string): Promise<void> {
    const command = new DeleteObjectCommand({
      Bucket: this.bucketName,
      Key: filePath,
    });

    await this.s3Client.send(command);
  }

  async fileExists(filePath: string): Promise<boolean> {
    try {
      const command = new HeadObjectCommand({
        Bucket: this.bucketName,
        Key: filePath,
      });

      await this.s3Client.send(command);
      return true;
    } catch (error: any) {
      if (error.name === 'NotFound' || error.$metadata?.httpStatusCode === 404) {
        return false;
      }
      throw error;
    }
  }

  async getFileUrl(filePath: string): Promise<string | null> {
    try {
      const command = new GetObjectCommand({
        Bucket: this.bucketName,
        Key: filePath,
      });

      // Gera URL pré-assinada válida por 1 hora
      const url = await getSignedUrl(this.s3Client, command, { expiresIn: 3600 });
      return url;
    } catch (error) {
      return null;
    }
  }

  /**
   * Gera uma chave única para o arquivo
   * Formato: timestamp-uuid-nomeOriginal
   */
  private generateKey(fileName: string): string {
    const timestamp = Date.now();
    const uuid = randomUUID();
    const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9.-]/g, '_');
    return `${timestamp}-${uuid}-${sanitizedFileName}`;
  }

  /**
   * Infere o content type baseado na extensão do arquivo
   */
  private getContentType(fileName: string): string {
    const extension = fileName.split('.').pop()?.toLowerCase();

    const contentTypes: Record<string, string> = {
      pdf: 'application/pdf',
      doc: 'application/msword',
      docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      txt: 'text/plain',
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      gif: 'image/gif',
      json: 'application/json',
      xml: 'application/xml',
      csv: 'text/csv',
    };

    return contentTypes[extension || ''] || 'application/octet-stream';
  }
}

