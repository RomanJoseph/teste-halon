import { Injectable } from '@nestjs/common';
import { BankAccountUserRepository } from '../repositories/bankAccountUser.repository';
import { CreateBankAccountUserRequest } from '../controller/request/createBankAccountUser.request';
import { BankAccountUser } from '../entities/bankAccountUser.entity';

@Injectable()
export class CreateBankAccountUserService {
  constructor(private readonly repository: BankAccountUserRepository) {}

  async create(data: CreateBankAccountUserRequest, userId: string): Promise<BankAccountUser> {
    const entity = new BankAccountUser();
    entity.user_id = userId;
    entity.bank_account_id = data.bank_account_id;

    return this.repository.save(entity);
  }
}
