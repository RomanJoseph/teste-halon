import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { TitleInstallmenteRepository } from '../repositories/titleInstallmente.repository';
import { TitleRepository } from 'src/modules/titles/repositories/title.repository';
import { TitleInstallmenteStatusEnum } from '../enum/titleInstallmenteStatus.enum';
import { TitleStatusEnum } from 'src/modules/titles/enum/titleStatus.enum';

@Injectable()
export class DeleteTitleInstallmenteService {
  constructor(
    private readonly repository: TitleInstallmenteRepository,
    private readonly titleRepository: TitleRepository,
  ) {}

  public async delete(id: string): Promise<void> {
    const installment = await this.repository.findById(id);
    if (!installment) {
      throw new NotFoundException('Installment not found');
    }
    if (installment.paid_value > 0) {
      throw new BadRequestException('Cannot delete an installment with payments');
    }

    const titleId = installment.title_id;
    await this.repository.delete(id);

    await this.syncTitleStatus(titleId);
  }

  private async syncTitleStatus(titleId: string) {
    const title = await this.titleRepository.findById(titleId);
    if (!title) return;

    const installments = await this.repository.find({
      where: { title_id: titleId },
    });

    const now = new Date();
    const allPaid = installments.length
      ? installments.every(
          (i) =>
            i.status === TitleInstallmenteStatusEnum.PAID ||
            Number(i.paid_value) >= Number(i.value),
        )
      : false;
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
