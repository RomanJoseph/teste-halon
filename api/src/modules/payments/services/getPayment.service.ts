import { Injectable, NotFoundException } from '@nestjs/common';
import { PaymentRepository } from '../repositories/payment.repository';
import { Payment } from '../entities/payment.entity';

@Injectable()
export class GetPaymentService {
  constructor(private readonly repository: PaymentRepository) {}

  public async findOne(id: string): Promise<Payment> {
    const entity = await this.repository.findById(id);

    if (!entity) {
      throw new NotFoundException('Payment not found!');
    }

    return entity;
  }
}
