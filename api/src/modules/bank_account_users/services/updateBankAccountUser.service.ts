import { Injectable, NotFoundException } from '@nestjs/common';
import { BankAccountUserRepository } from '../repositories/bankAccountUser.repository';
import { UpdateBankAccountUserRequest } from '../controller/request/updateBankAccountUser.request';
import { BankAccountUser } from '../entities/bankAccountUser.entity';

@Injectable()
export class UpdateBankAccountUserService {
  constructor(private readonly repository: BankAccountUserRepository) {}

  async update(id: string, data: UpdateBankAccountUserRequest): Promise<BankAccountUser> {
    const entity = await this.repository.findById(id);

    if (!entity) {
      throw new NotFoundException('BankAccountUser not found!');
    }

    entity.bank_account_id = data.bank_account_id;
    return this.repository.save(entity);
  }
}
