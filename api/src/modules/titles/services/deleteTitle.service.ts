import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { In } from 'typeorm';
import { TitleRepository } from '../repositories/title.repository';
import { TitleInstallmenteRepository } from 'src/modules/title_installmentes/repositories/titleInstallmente.repository';
import { PaymentRepository } from 'src/modules/payments/repositories/payment.repository';

@Injectable()
export class DeleteTitleService {
  constructor(
    private readonly repository: TitleRepository,
    private readonly installmentRepository: TitleInstallmenteRepository,
    private readonly paymentRepository: PaymentRepository,
  ) {}

  public async delete(id: string): Promise<void> {
    const title = await this.repository.findById(id);
    if (!title) {
      throw new NotFoundException('Title not found');
    }

    const installments = await this.installmentRepository.find({
      where: { title_id: id },
    });
    const installmentIds = installments.map((inst) => inst.id);

    if (installments.some((inst) => Number(inst.paid_value) > 0)) {
      throw new BadRequestException(
        'Cannot delete a title with paid installments',
      );
    }

    if (installmentIds.length) {
      const payments = await this.paymentRepository.find({
        where: { title_installment_id: In(installmentIds) },
      });
      if (payments.length) {
        throw new BadRequestException(
          'Cannot delete a title with payments registered',
        );
      }
      await this.installmentRepository.delete({ title_id: id });
    }

    await this.repository.delete(id);
  }
}
