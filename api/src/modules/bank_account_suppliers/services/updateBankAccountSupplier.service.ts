import { Injectable, NotFoundException } from '@nestjs/common';
import { BankAccountSupplierRepository } from '../repositories/bankAccountSupplier.repository';
import { UpdateBankAccountSupplierRequest } from '../controller/request/updateBankAccountSupplier.request';
import { BankAccountSupplier } from '../entities/bankAccountSupplier.entity';

@Injectable()
export class UpdateBankAccountSupplierService {
  constructor(private readonly repository: BankAccountSupplierRepository) {}

  async update(id: string, data: UpdateBankAccountSupplierRequest): Promise<BankAccountSupplier> {
    const entity = await this.repository.findById(id);

    if (!entity) {
      throw new NotFoundException('BankAccountSupplier not found!');
    }

    entity.supplier_id = data.supplier_id;
    entity.bank_account_id = data.bank_account_id;
    return this.repository.save(entity);
  }
}
