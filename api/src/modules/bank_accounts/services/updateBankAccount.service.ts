import { Injectable, NotFoundException } from '@nestjs/common';
import { BankAccountRepository } from '../repositories/bankAccount.repository';
import { UpdateBankAccountRequest } from '../controller/request/updateBankAccount.request';
import { BankAccount } from '../entities/bankAccount.entity';

@Injectable()
export class UpdateBankAccountService {
  constructor(private readonly repository: BankAccountRepository) {}

  async update(id: string, data: UpdateBankAccountRequest): Promise<BankAccount> {
    const entity = await this.repository.findById(id);

    if (!entity) {
      throw new NotFoundException('BankAccount not found!');
    }

    entity.bank_name = data.bank_name;
    entity.bank_code = data.bank_code;
    entity.branch_number = data.branch_number;
    entity.account_number = data.account_number;
    return this.repository.save(entity);
  }
}
