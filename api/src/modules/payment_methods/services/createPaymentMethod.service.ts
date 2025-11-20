import { Injectable } from '@nestjs/common';
import { PaymentMethodRepository } from '../repositories/paymentMethod.repository';
import { CreatePaymentMethodRequest } from '../controller/request/createPaymentMethod.request';
import { PaymentMethod } from '../entities/paymentMethod.entity';

@Injectable()
export class CreatePaymentMethodService {
  constructor(private readonly repository: PaymentMethodRepository) {}

  async create(data: CreatePaymentMethodRequest): Promise<PaymentMethod> {
    const entity = new PaymentMethod();

    entity.name = data.name;

    return this.repository.save(entity);
  }
}
