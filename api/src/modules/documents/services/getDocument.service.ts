import { Injectable, NotFoundException } from '@nestjs/common';
import { DocumentRepository } from '../repositories/document.repository';
import { Document } from '../entities/document.entity';

@Injectable()
export class GetDocumentService {
  constructor(private readonly repository: DocumentRepository) {}

  public async findOne(id: string): Promise<Document> {
    const entity = await this.repository.findById(id);

    if (!entity) {
      throw new NotFoundException('Document not found!');
    }

    return entity;
  }
}
