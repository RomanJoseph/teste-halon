import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { TitleInstallmenteRepository } from '../repositories/titleInstallmente.repository';
import { UpdateTitleInstallmenteRequest } from '../controller/request/updateTitleInstallmente.request';
import { TitleInstallmente } from '../entities/titleInstallmente.entity';
import { TitleRepository } from 'src/modules/titles/repositories/title.repository';
import { TitleInstallmenteStatusEnum } from '../enum/titleInstallmenteStatus.enum';
import { TitleStatusEnum } from 'src/modules/titles/enum/titleStatus.enum';

@Injectable()
export class UpdateTitleInstallmenteService {
  constructor(
    private readonly repository: TitleInstallmenteRepository,
    private readonly titleRepository: TitleRepository,
  ) {}

  async update(id: string, data: UpdateTitleInstallmenteRequest): Promise<TitleInstallmente> {
    const entity = await this.repository.findById(id);

    if (!entity) {
      throw new NotFoundException('TitleInstallmente not found!');
    }

    if (data.value !== undefined && data.value <= 0) {
      throw new BadRequestException('Installment value must be positive');
    }

    if (
      data.value !== undefined &&
      Number(data.value) < Number(entity.paid_value ?? 0) - 0.0001
    ) {
      throw new BadRequestException(
        'Cannot reduce installment value below what was already paid',
      );
    }

    entity.value = data.value ?? entity.value;
    entity.status = data.status ?? entity.status;
    entity.due_date = data.due_date
      ? new Date(data.due_date)
      : entity.due_date;

    if (
      entity.paid_value > entity.value + 0.0001 &&
      entity.status !== TitleInstallmenteStatusEnum.PAID
    ) {
      entity.status = TitleInstallmenteStatusEnum.PAID;
    }

    const saved = await this.repository.save(entity);
    await this.syncTitleStatus(entity.title_id);
    return saved;
  }

  private async syncTitleStatus(titleId: string) {
    const title = await this.titleRepository.findById(titleId);
    if (!title) return;

    const installments = await this.repository.find({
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
