import { Injectable } from '@nestjs/common';
import { IFilterResponse } from 'src/shared/helpers/filters/IFilterResponse';
import { IFilterQuery } from 'src/shared/helpers/filters/typeorm/FilterBuilder';
import { TitleInstallmenteRepository } from '../repositories/titleInstallmente.repository';
import { TitleInstallmente } from '../entities/titleInstallmente.entity';

@Injectable()
export class ListTitleInstallmenteService {
  constructor(private readonly repository: TitleInstallmenteRepository) {}

  public async execute(query: IFilterQuery): Promise<IFilterResponse<TitleInstallmente>> {
    const [result, total] = await this.repository.findAll(query);

    return {
      result,
      total,
      total_page: Math.ceil(total / (query.per_page || 10)),
    };
  }
}
