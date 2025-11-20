import { Injectable } from '@nestjs/common';
import { SupplierRepository } from '../repositories/supplier.repository';
import { Supplier } from '../entities/supplier.entity';

@Injectable()
export class DeleteSupplierService {
  constructor(private readonly repository: SupplierRepository) {}

  public async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }
}
