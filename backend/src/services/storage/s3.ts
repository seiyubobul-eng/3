import { StorageAdapter } from './index';
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand, HeadObjectCommand } from '@aws-sdk/client-s3';
import * as fs from 'fs';
import { Readable } from 'stream';

export class S3StorageAdapter implements StorageAdapter {
  private client: S3Client;
  private bucket: string;

  constructor() {
    const endpoint = process.env.S3_ENDPOINT || '';
    const region = process.env.S3_REGION || 'us-east-1';
    const accessKeyId = process.env.S3_ACCESS_KEY_ID || '';
    const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY || '';
    this.bucket = process.env.S3_BUCKET || 'node-x-bucket';

    const s3Config: any = {
      region,
      credentials: {
        accessKeyId,
        secretAccessKey
      }
    };

    if (endpoint) {
      s3Config.endpoint = endpoint;
      s3Config.forcePathStyle = true; // Required for MinIO / LocalStack / R2 compatibility
    }

    this.client = new S3Client(s3Config);
  }

  async saveFile(fileId: string, sourcePath: string): Promise<string> {
    const fileStream = fs.createReadStream(sourcePath);
    const stats = await fs.promises.stat(sourcePath);

    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: fileId,
        Body: fileStream,
        ContentLength: stats.size
      })
    );

    // Delete temporary source file
    await fs.promises.unlink(sourcePath).catch(() => {});

    return fileId;
  }

  async getFileStream(fileId: string, range?: { start: number; end: number }): Promise<Readable> {
    let rangeHeader = undefined;
    if (range) {
      rangeHeader = `bytes=${range.start}-${range.end}`;
    }

    const response = await this.client.send(
      new GetObjectCommand({
        Bucket: this.bucket,
        Key: fileId,
        Range: rangeHeader
      })
    );

    if (!response.Body) {
      throw new Error('S3 GetObject response body is empty');
    }

    return response.Body as Readable;
  }

  async deleteFile(fileId: string): Promise<void> {
    await this.client.send(
      new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: fileId
      })
    );
  }

  async getFileSize(fileId: string): Promise<number> {
    const response = await this.client.send(
      new HeadObjectCommand({
        Bucket: this.bucket,
        Key: fileId
      })
    );

    return response.ContentLength || 0;
  }
}
