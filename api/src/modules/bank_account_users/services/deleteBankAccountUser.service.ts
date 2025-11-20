import { Injectable } from '@nestjs/common';
import { BankAccountUserRepository } from '../repositories/bankAccountUser.repository';
import { BankAccountUser } from '../entities/bankAccountUser.entity';

@Injectable()
export class DeleteBankAccountUserService {
  constructor(private readonly repository: BankAccountUserRepository) {}

  public async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }
}
