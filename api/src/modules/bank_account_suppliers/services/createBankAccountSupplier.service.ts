import { Injectable } from '@nestjs/common';
import { BankAccountSupplierRepository } from '../repositories/bankAccountSupplier.repository';
import { CreateBankAccountSupplierRequest } from '../controller/request/createBankAccountSupplier.request';
import { BankAccountSupplier } from '../entities/bankAccountSupplier.entity';

@Injectable()
export class CreateBankAccountSupplierService {
  constructor(private readonly repository: BankAccountSupplierRepository) {}

  async create(data: CreateBankAccountSupplierRequest): Promise<BankAccountSupplier> {
    const entity = new BankAccountSupplier();

    entity.supplier_id = data.supplier_id;
    entity.bank_account_id = data.bank_account_id;

    return this.repository.save(entity);
  }
}
