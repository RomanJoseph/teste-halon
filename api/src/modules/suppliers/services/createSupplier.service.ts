import { BadRequestException, Injectable } from '@nestjs/common';
import { SupplierRepository } from '../repositories/supplier.repository';
import { CreateSupplierRequest } from '../controller/request/createSupplier.request';
import { Supplier } from '../entities/supplier.entity';

@Injectable()
export class CreateSupplierService {
  constructor(private readonly repository: SupplierRepository) {}

  async create(data: CreateSupplierRequest): Promise<Supplier> {
    const exists = await this.repository.findOne({
      where: { name: data.name },
    });
    if (exists) {
      throw new BadRequestException('Supplier name already exists');
    }

    const entity = new Supplier();
    entity.name = data.name;
    entity.notes = data.notes ?? null;

    try {
      return await this.repository.save(entity);
    } catch (err: any) {
      if (err?.code === '23505') {
        throw new BadRequestException('Supplier name already exists');
      }
      throw err;
    }
  }
}
