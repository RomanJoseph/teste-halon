import { Injectable } from '@nestjs/common';
import { promises as fs } from 'fs';
import * as path from 'path';
import { envConfig } from '../env/envConfig';
import { StorageAdapter, StorageSaveOptions, StorageFileInfo } from './storage.adapter';

@Injectable()
export class LocalStorageAdapter implements StorageAdapter {
  private baseDir: string;

  constructor() {
    this.baseDir = path.resolve(process.cwd(), envConfig.storage.uploadsDir);
  }

  private async ensureBaseDir() {
    await fs.mkdir(this.baseDir, { recursive: true });
  }

  async save(buffer: Buffer, options: StorageSaveOptions): Promise<StorageFileInfo> {
    await this.ensureBaseDir();
    const filename = `${Date.now()}-${options.filename}`;
    const filePath = path.join(this.baseDir, filename);
    await fs.writeFile(filePath, buffer);
    return { path: filePath };
  }

  async delete(filePath: string): Promise<void> {
    try {
      await fs.unlink(filePath);
    } catch (err: any) {
      // If file not found, ignore
      if (err?.code !== 'ENOENT') {
        throw err;
      }
    }
  }
}
