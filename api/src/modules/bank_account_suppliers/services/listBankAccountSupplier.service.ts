import { Injectable } from '@nestjs/common';
import { IFilterResponse } from 'src/shared/helpers/filters/IFilterResponse';
import { IFilterQuery } from 'src/shared/helpers/filters/typeorm/FilterBuilder';
import { BankAccountSupplierRepository } from '../repositories/bankAccountSupplier.repository';
import { BankAccountSupplier } from '../entities/bankAccountSupplier.entity';

@Injectable()
export class ListBankAccountSupplierService {
  constructor(private readonly repository: BankAccountSupplierRepository) {}

  public async execute(query: IFilterQuery): Promise<IFilterResponse<BankAccountSupplier>> {
    const [result, total] = await this.repository.findAll(query);

    return {
      result,
      total,
      total_page: Math.ceil(total / (query.per_page || 10)),
    };
  }
}
