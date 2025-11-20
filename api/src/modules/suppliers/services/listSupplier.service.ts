import { Injectable } from '@nestjs/common';
import { IFilterResponse } from 'src/shared/helpers/filters/IFilterResponse';
import { IFilterQuery } from 'src/shared/helpers/filters/typeorm/FilterBuilder';
import { SupplierRepository } from '../repositories/supplier.repository';
import { Supplier } from '../entities/supplier.entity';

@Injectable()
export class ListSupplierService {
  constructor(private readonly repository: SupplierRepository) {}

  public async execute(query: IFilterQuery): Promise<IFilterResponse<Supplier>> {
    const [result, total] = await this.repository.findAll(query);

    return {
      result,
      total,
      total_page: Math.ceil(total / (query.per_page || 10)),
    };
  }
}
