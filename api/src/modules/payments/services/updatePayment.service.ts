import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PaymentRepository } from '../repositories/payment.repository';
import { UpdatePaymentRequest } from '../controller/request/updatePayment.request';
import { Payment } from '../entities/payment.entity';
import { TitleInstallmenteRepository } from 'src/modules/title_installmentes/repositories/titleInstallmente.repository';
import { TitleInstallmenteStatusEnum } from 'src/modules/title_installmentes/enum/titleInstallmenteStatus.enum';
import { TitleRepository } from 'src/modules/titles/repositories/title.repository';
import { TitleStatusEnum } from 'src/modules/titles/enum/titleStatus.enum';
import { PaymentStatusEnum } from '../enum/paymentStatus.enum';

@Injectable()
export class UpdatePaymentService {
  constructor(
    private readonly repository: PaymentRepository,
    private readonly installmentRepository: TitleInstallmenteRepository,
    private readonly titleRepository: TitleRepository,
  ) {}

  async update(id: string, data: UpdatePaymentRequest): Promise<Payment> {
    const entity = await this.repository.findById(id);

    if (!entity) {
      throw new NotFoundException('Payment not found!');
    }

    const installment = await this.installmentRepository.findById(
      entity.title_installment_id,
    );
    if (!installment) {
      throw new NotFoundException('Installment not found');
    }
    if (
      entity.status === PaymentStatusEnum.CONCILED ||
      entity.status === PaymentStatusEnum.VOIDED
    ) {
      throw new BadRequestException('Cannot update a conciled or voided payment');
    }

    const newValue =
      data.value !== undefined ? Number(data.value) : Number(entity.value);
    const delta = newValue - Number(entity.value);
    const remaining =
      Number(installment.value) - Number(installment.paid_value ?? 0);
    if (delta > remaining + 0.0001) {
      throw new BadRequestException(
        'Updated value would exceed installment balance',
      );
    }
    if (newValue <= 0) {
      throw new BadRequestException('Payment value must be greater than zero');
    }

    entity.value = newValue;
    entity.sender_bank_account_id =
      data.sender_bank_account_id ?? entity.sender_bank_account_id;
    entity.receiver_bank_account_id =
      data.receiver_bank_account_id ?? entity.receiver_bank_account_id;
    entity.payment_method_id =
      data.payment_method_id ?? entity.payment_method_id;
    entity.paid_at = data.paid_at ? new Date(data.paid_at) : entity.paid_at;
    entity.note = data.note ?? entity.note;

    if (delta !== 0) {
      const updatedPaidValue = Number(installment.paid_value ?? 0) + delta;
      if (updatedPaidValue < -0.0001) {
        throw new BadRequestException('Installment paid value cannot be negative');
      }
      installment.paid_value = updatedPaidValue;
    }

    if (installment.paid_value >= installment.value - 0.0001) {
      installment.status = TitleInstallmenteStatusEnum.PAID;
      installment.paid_at = entity.paid_at;
    } else if (installment.paid_value > 0) {
      installment.status = TitleInstallmenteStatusEnum.PARTIAL;
      installment.paid_at = null;
    } else {
      installment.status = new Date(installment.due_date) < new Date()
        ? TitleInstallmenteStatusEnum.OVERDUE
        : TitleInstallmenteStatusEnum.PENDING;
      installment.paid_at = null;
    }

    const saved = await this.repository.save(entity);
    await this.installmentRepository.save(installment);
    await this.syncTitleStatus(installment.title_id);

    return saved;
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
      title.paid_at =
        installments
          .filter((i) => i.paid_at)
          .sort(
            (a, b) =>
              new Date(b.paid_at ?? 0).getTime() -
              new Date(a.paid_at ?? 0).getTime(),
          )[0]?.paid_at ?? new Date();
    } else if (anyOverdue) {
      title.status = TitleStatusEnum.OVERDUE;
      title.paid_at = null;
    } else if (anyPaid) {
      title.status = TitleStatusEnum.PARTIAL;
      title.paid_at = null;
    } else {
      title.status = TitleStatusEnum.PENDING;
      title.paid_at = null;
    }

    await this.titleRepository.save(title);
  }
}
