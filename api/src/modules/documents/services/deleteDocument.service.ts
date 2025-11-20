import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { DocumentRepository } from '../repositories/document.repository';
import { STORAGE_ADAPTER } from 'src/infra/storage/storage.provider';
import { StorageAdapter } from 'src/infra/storage/storage.adapter';

@Injectable()
export class DeleteDocumentService {
  constructor(
    private readonly repository: DocumentRepository,
    @Inject(STORAGE_ADAPTER) private readonly storage: StorageAdapter,
  ) {}

  public async delete(id: string): Promise<void> {
    const doc = await this.repository.findById(id);
    if (!doc) {
      throw new NotFoundException('Document not found');
    }
    if (doc.file_path) {
      await this.storage.delete(doc.file_path);
    }
    await this.repository.delete(id);
  }
}
