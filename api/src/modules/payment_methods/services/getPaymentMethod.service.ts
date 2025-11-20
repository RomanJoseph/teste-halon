import { Injectable, NotFoundException } from '@nestjs/common';
import { PaymentMethodRepository } from '../repositories/paymentMethod.repository';
import { PaymentMethod } from '../entities/paymentMethod.entity';

@Injectable()
export class GetPaymentMethodService {
  constructor(private readonly repository: PaymentMethodRepository) {}

  public async findOne(id: string): Promise<PaymentMethod> {
    const entity = await this.repository.findById(id);

    if (!entity) {
      throw new NotFoundException('PaymentMethod not found!');
    }

    return entity;
  }
}
