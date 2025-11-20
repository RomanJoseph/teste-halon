import { Injectable } from '@nestjs/common';
import { IFilterResponse } from 'src/shared/helpers/filters/IFilterResponse';
import { IFilterQuery } from 'src/shared/helpers/filters/typeorm/FilterBuilder';
import { DocumentRepository } from '../repositories/document.repository';
import { Document } from '../entities/document.entity';

@Injectable()
export class ListDocumentService {
  constructor(private readonly repository: DocumentRepository) {}

  public async execute(query: IFilterQuery): Promise<IFilterResponse<Document>> {
    const [result, total] = await this.repository.findAll(query);

    return {
      result,
      total,
      total_page: Math.ceil(total / (query.per_page || 10)),
    };
  }
}
