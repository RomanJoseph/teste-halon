import { Injectable, NotFoundException } from '@nestjs/common';
import { SupplierRepository } from '../repositories/supplier.repository';
import { Supplier } from '../entities/supplier.entity';

@Injectable()
export class GetSupplierService {
  constructor(private readonly repository: SupplierRepository) {}

  public async findOne(id: string): Promise<Supplier> {
    const entity = await this.repository.findById(id);

    if (!entity) {
      throw new NotFoundException('Supplier not found!');
    }

    return entity;
  }
}
