export interface StorageSaveOptions {
  filename: string;
  mimeType: string;
}

export interface StorageFileInfo {
  path: string;
}

export interface StorageAdapter {
  save(buffer: Buffer, options: StorageSaveOptions): Promise<StorageFileInfo>;
  delete(filePath: string): Promise<void>;
}
