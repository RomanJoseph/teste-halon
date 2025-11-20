import { Injectable, NotFoundException } from '@nestjs/common';
import { PaymentMethodRepository } from '../repositories/paymentMethod.repository';
import { UpdatePaymentMethodRequest } from '../controller/request/updatePaymentMethod.request';
import { PaymentMethod } from '../entities/paymentMethod.entity';

@Injectable()
export class UpdatePaymentMethodService {
  constructor(private readonly repository: PaymentMethodRepository) {}

  async update(id: string, data: UpdatePaymentMethodRequest): Promise<PaymentMethod> {
    const entity = await this.repository.findById(id);

    if (!entity) {
      throw new NotFoundException('PaymentMethod not found!');
    }

    entity.name = data.name;
    return this.repository.save(entity);
  }
}
