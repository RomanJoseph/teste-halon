import { Injectable } from '@nestjs/common';
import { BankAccountRepository } from '../repositories/bankAccount.repository';
import { BankAccount } from '../entities/bankAccount.entity';

@Injectable()
export class DeleteBankAccountService {
  constructor(private readonly repository: BankAccountRepository) {}

  public async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }
}
