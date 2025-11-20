import { Injectable } from '@nestjs/common';
import { BankAccountRepository } from '../repositories/bankAccount.repository';
import { CreateBankAccountRequest } from '../controller/request/createBankAccount.request';
import { BankAccount } from '../entities/bankAccount.entity';

@Injectable()
export class CreateBankAccountService {
  constructor(private readonly repository: BankAccountRepository) {}

  async create(data: CreateBankAccountRequest): Promise<BankAccount> {
    const entity = new BankAccount();

    entity.bank_name = data.bank_name;
    entity.bank_code = data.bank_code;
    entity.branch_number = data.branch_number;
    entity.account_number = data.account_number;

    return this.repository.save(entity);
  }
}
