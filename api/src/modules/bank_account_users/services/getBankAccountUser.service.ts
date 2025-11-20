import { Injectable, NotFoundException } from '@nestjs/common';
import { BankAccountUserRepository } from '../repositories/bankAccountUser.repository';
import { BankAccountUser } from '../entities/bankAccountUser.entity';

@Injectable()
export class GetBankAccountUserService {
  constructor(private readonly repository: BankAccountUserRepository) {}

  public async findOne(id: string): Promise<BankAccountUser> {
    const entity = await this.repository.findById(id);

    if (!entity) {
      throw new NotFoundException('BankAccountUser not found!');
    }

    return entity;
  }
}
