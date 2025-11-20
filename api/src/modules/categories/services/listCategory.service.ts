import { Injectable } from '@nestjs/common';
import { IFilterResponse } from 'src/shared/helpers/filters/IFilterResponse';
import { IFilterQuery } from 'src/shared/helpers/filters/typeorm/FilterBuilder';
import { CategoryRepository } from '../repositories/category.repository';
import { Category } from '../entities/category.entity';

@Injectable()
export class ListCategoryService {
  constructor(private readonly repository: CategoryRepository) {}

  public async execute(query: IFilterQuery): Promise<IFilterResponse<Category>> {
    const [result, total] = await this.repository.findAll(query);

    return {
      result,
      total,
      total_page: Math.ceil(total / (query.per_page || 10)),
    };
  }
}
