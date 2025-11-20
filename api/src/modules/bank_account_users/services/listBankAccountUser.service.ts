import { Injectable } from '@nestjs/common';
import { IFilterResponse } from 'src/shared/helpers/filters/IFilterResponse';
import { IFilterQuery } from 'src/shared/helpers/filters/typeorm/FilterBuilder';
import { BankAccountUserRepository } from '../repositories/bankAccountUser.repository';
import { BankAccountUser } from '../entities/bankAccountUser.entity';

@Injectable()
export class ListBankAccountUserService {
  constructor(private readonly repository: BankAccountUserRepository) {}

  public async execute(query: IFilterQuery): Promise<IFilterResponse<BankAccountUser>> {
    const [result, total] = await this.repository.findAll(query);

    return {
      result,
      total,
      total_page: Math.ceil(total / (query.per_page || 10)),
    };
  }
}
