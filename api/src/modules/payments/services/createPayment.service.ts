import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PaymentRepository } from '../repositories/payment.repository';
import { CreatePaymentRequest } from '../controller/request/createPayment.request';
import { Payment } from '../entities/payment.entity';
import { TitleInstallmenteRepository } from 'src/modules/title_installmentes/repositories/titleInstallmente.repository';
import { TitleInstallmenteStatusEnum } from 'src/modules/title_installmentes/enum/titleInstallmenteStatus.enum';
import { TitleRepository } from 'src/modules/titles/repositories/title.repository';
import { TitleStatusEnum } from 'src/modules/titles/enum/titleStatus.enum';
import { PaymentStatusEnum } from '../enum/paymentStatus.enum';

@Injectable()
export class CreatePaymentService {
  constructor(
    private readonly repository: PaymentRepository,
    private readonly installmentRepository: TitleInstallmenteRepository,
    private readonly titleRepository: TitleRepository,
  ) {}

  async create(data: CreatePaymentRequest): Promise<Payment> {
    const installment = await this.installmentRepository.findById(
      data.title_installment_id,
    );
    if (!installment) {
      throw new NotFoundException('Installment not found');
    }

    const remaining =
      Number(installment.value) - Number(installment.paid_value ?? 0);
    if (data.value <= 0) {
      throw new BadRequestException('Payment value must be greater than zero');
    }
    if (data.value > remaining + 0.0001) {
      throw new BadRequestException(
        'Payment value exceeds remaining installment balance',
      );
    }

    const entity = new Payment();

    entity.title_installment_id = data.title_installment_id;
    entity.value = data.value;
    entity.sender_bank_account_id = data.sender_bank_account_id;
    entity.receiver_bank_account_id = data.receiver_bank_account_id;
    entity.payment_method_id = data.payment_method_id;
    entity.paid_at = new Date(data.paid_at);
    entity.note = data.note ?? null;
    entity.status = PaymentStatusEnum.REGISTERED;
    entity.conciled_at = null;
    entity.conciled_by = null;

    const saved = await this.repository.save(entity);

    installment.paid_value =
      Number(installment.paid_value ?? 0) + Number(data.value);
    if (installment.paid_value >= installment.value - 0.0001) {
      installment.status = TitleInstallmenteStatusEnum.PAID;
      installment.paid_at = entity.paid_at;
    } else {
      installment.status = TitleInstallmenteStatusEnum.PARTIAL;
      installment.paid_at = null;
    }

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
