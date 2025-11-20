import { Injectable } from '@nestjs/common';
import { BankAccountSupplierRepository } from '../repositories/bankAccountSupplier.repository';
import { BankAccountSupplier } from '../entities/bankAccountSupplier.entity';

@Injectable()
export class DeleteBankAccountSupplierService {
  constructor(private readonly repository: BankAccountSupplierRepository) {}

  public async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }
}
