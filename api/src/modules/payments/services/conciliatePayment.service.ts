import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PaymentRepository } from '../repositories/payment.repository';
import { PaymentStatusEnum } from '../enum/paymentStatus.enum';

@Injectable()
export class ConciliatePaymentService {
  constructor(private readonly repository: PaymentRepository) {}

  async execute(id: string, userId: string): Promise<void> {
    const payment = await this.repository.findById(id);
    if (!payment) {
      throw new NotFoundException('Payment not found');
    }
    if (payment.status === PaymentStatusEnum.CONCILED) {
      throw new BadRequestException('Payment already conciled');
    }
    if (payment.status === PaymentStatusEnum.VOIDED) {
      throw new BadRequestException('Cannot concile a voided payment');
    }

    payment.status = PaymentStatusEnum.CONCILED;
    payment.conciled_at = new Date();
    payment.conciled_by = userId;

    await this.repository.save(payment);
  }
}
