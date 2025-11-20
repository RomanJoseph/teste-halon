import { Injectable, NotFoundException } from '@nestjs/common';
import { BankAccountSupplierRepository } from '../repositories/bankAccountSupplier.repository';
import { BankAccountSupplier } from '../entities/bankAccountSupplier.entity';

@Injectable()
export class GetBankAccountSupplierService {
  constructor(private readonly repository: BankAccountSupplierRepository) {}

  public async findOne(id: string): Promise<BankAccountSupplier> {
    const entity = await this.repository.findById(id);

    if (!entity) {
      throw new NotFoundException('BankAccountSupplier not found!');
    }

    return entity;
  }
}
