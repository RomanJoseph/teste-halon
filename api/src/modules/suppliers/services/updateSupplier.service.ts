import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { SupplierRepository } from '../repositories/supplier.repository';
import { UpdateSupplierRequest } from '../controller/request/updateSupplier.request';
import { Supplier } from '../entities/supplier.entity';

@Injectable()
export class UpdateSupplierService {
  constructor(private readonly repository: SupplierRepository) {}

  async update(id: string, data: UpdateSupplierRequest): Promise<Supplier> {
    const entity = await this.repository.findById(id);

    if (!entity) {
      throw new NotFoundException('Supplier not found!');
    }

    if (data.name && data.name !== entity.name) {
      const exists = await this.repository.findOne({ where: { name: data.name } });
      if (exists) {
        throw new BadRequestException('Supplier name already exists');
      }
    }

    entity.name = data.name ?? entity.name;
    entity.notes = data.notes ?? entity.notes;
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
