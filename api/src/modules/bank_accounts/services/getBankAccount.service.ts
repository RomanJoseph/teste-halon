import { Injectable, NotFoundException } from '@nestjs/common';
import { BankAccountRepository } from '../repositories/bankAccount.repository';
import { BankAccount } from '../entities/bankAccount.entity';

@Injectable()
export class GetBankAccountService {
  constructor(private readonly repository: BankAccountRepository) {}

  public async findOne(id: string): Promise<BankAccount> {
    const entity = await this.repository.findById(id);

    if (!entity) {
      throw new NotFoundException('BankAccount not found!');
    }

    return entity;
  }
}
