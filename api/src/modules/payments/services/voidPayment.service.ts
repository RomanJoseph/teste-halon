import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PaymentRepository } from '../repositories/payment.repository';
import { TitleInstallmenteRepository } from 'src/modules/title_installmentes/repositories/titleInstallmente.repository';
import { TitleInstallmenteStatusEnum } from 'src/modules/title_installmentes/enum/titleInstallmenteStatus.enum';
import { TitleRepository } from 'src/modules/titles/repositories/title.repository';
import { TitleStatusEnum } from 'src/modules/titles/enum/titleStatus.enum';
import { PaymentStatusEnum } from '../enum/paymentStatus.enum';

@Injectable()
export class VoidPaymentService {
  constructor(
    private readonly paymentRepository: PaymentRepository,
    private readonly installmentRepository: TitleInstallmenteRepository,
    private readonly titleRepository: TitleRepository,
  ) {}

  async execute(id: string): Promise<void> {
    const payment = await this.paymentRepository.findById(id);
    if (!payment) {
      throw new NotFoundException('Payment not found');
    }
    if (payment.status === PaymentStatusEnum.CONCILED) {
      throw new BadRequestException('Cannot void a conciled payment');
    }
    if (payment.status === PaymentStatusEnum.VOIDED) {
      return;
    }

    const installment = await this.installmentRepository.findById(
      payment.title_installment_id,
    );
    if (installment) {
      installment.paid_value = Math.max(
        0,
        Number(installment.paid_value ?? 0) - Number(payment.value),
      );
      if (installment.paid_value >= installment.value - 0.0001) {
        installment.status = TitleInstallmenteStatusEnum.PAID;
      } else if (installment.paid_value > 0) {
        installment.status = TitleInstallmenteStatusEnum.PARTIAL;
      } else {
        installment.status =
          new Date(installment.due_date) < new Date()
            ? TitleInstallmenteStatusEnum.OVERDUE
            : TitleInstallmenteStatusEnum.PENDING;
      }
      installment.paid_at = null;
      await this.installmentRepository.save(installment);
      await this.syncTitleStatus(installment.title_id);
    }

    payment.status = PaymentStatusEnum.VOIDED;
    await this.paymentRepository.save(payment);
  }

  private async syncTitleStatus(titleId: string) {
    const title = await this.titleRepository.findById(titleId);
    if (!title) return;

    const installments = await this.installmentRepository.find({
      where: { title_id: titleId },
    });

    const now = new Date();
    const allPaid = installments.every(
      (i) =>
        i.status === TitleInstallmenteStatusEnum.PAID ||
        Number(i.paid_value) >= Number(i.value),
    );
    const anyOverdue = installments.some(
      (i) =>
        Number(i.paid_value) < Number(i.value) &&
        new Date(i.due_date) < now,
    );
    const anyPaid = installments.some(
      (i) =>
        i.status === TitleInstallmenteStatusEnum.PARTIAL ||
        i.status === TitleInstallmenteStatusEnum.PAID ||
        Number(i.paid_value) > 0,
    );

    if (allPaid) {
      title.status = TitleStatusEnum.PAID;
    } else if (anyOverdue) {
      title.status = TitleStatusEnum.OVERDUE;
    } else if (anyPaid) {
      title.status = TitleStatusEnum.PARTIAL;
    } else {
      title.status = TitleStatusEnum.PENDING;
    }

    await this.titleRepository.save(title);
  }
}
