import { Injectable } from '@nestjs/common';
import { PaymentMethodRepository } from '../repositories/paymentMethod.repository';
import { PaymentMethod } from '../entities/paymentMethod.entity';

@Injectable()
export class DeletePaymentMethodService {
  constructor(private readonly repository: PaymentMethodRepository) {}

  public async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }
}
