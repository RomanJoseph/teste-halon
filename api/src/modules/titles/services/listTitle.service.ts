import { Injectable } from '@nestjs/common';
import { IFilterResponse } from 'src/shared/helpers/filters/IFilterResponse';
import { IFilterQuery } from 'src/shared/helpers/filters/typeorm/FilterBuilder';
import { TitleRepository } from '../repositories/title.repository';
import { Title } from '../entities/title.entity';

@Injectable()
export class ListTitleService {
  constructor(private readonly repository: TitleRepository) {}

  public async execute(query: IFilterQuery): Promise<IFilterResponse<Title>> {
    const [result, total] = await this.repository.findAll(query);

    return {
      result,
      total,
      total_page: Math.ceil(total / (query.per_page || 10)),
    };
  }
}
