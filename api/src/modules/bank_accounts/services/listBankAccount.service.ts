import { Injectable } from '@nestjs/common';
import { IFilterResponse } from 'src/shared/helpers/filters/IFilterResponse';
import { IFilterQuery } from 'src/shared/helpers/filters/typeorm/FilterBuilder';
import { BankAccountRepository } from '../repositories/bankAccount.repository';
import { BankAccount } from '../entities/bankAccount.entity';

@Injectable()
export class ListBankAccountService {
  constructor(private readonly repository: BankAccountRepository) {}

  public async execute(query: IFilterQuery): Promise<IFilterResponse<BankAccount>> {
    const [result, total] = await this.repository.findAll(query);

    return {
      result,
      total,
      total_page: Math.ceil(total / (query.per_page || 10)),
    };
  }
}
