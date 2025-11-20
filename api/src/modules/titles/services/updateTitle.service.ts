import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { TitleRepository } from '../repositories/title.repository';
import { UpdateTitleRequest } from '../controller/request/updateTitle.request';
import { Title } from '../entities/title.entity';
import { TitleInstallmenteRepository } from 'src/modules/title_installmentes/repositories/titleInstallmente.repository';
import { TitleStatusEnum } from '../enum/titleStatus.enum';
import { TitleInstallmenteStatusEnum } from 'src/modules/title_installmentes/enum/titleInstallmenteStatus.enum';

@Injectable()
export class UpdateTitleService {
  constructor(
    private readonly repository: TitleRepository,
    private readonly installmentRepository: TitleInstallmenteRepository,
  ) {}

  async update(id: string, data: UpdateTitleRequest): Promise<Title> {
    const entity = await this.repository.findById(id);

    if (!entity) {
      throw new NotFoundException('Title not found!');
    }

    const installments = await this.installmentRepository.find({
      where: { title_id: id },
    });
    const paidTotal = installments.reduce(
      (sum, item) => sum + Number(item.paid_value ?? 0),
      0,
    );

    if (
      data.total_value !== undefined &&
      Number(data.total_value) < paidTotal - 0.0001
    ) {
      throw new BadRequestException(
        'Cannot set total_value below paid amount',
      );
    }

    if (data.status === TitleStatusEnum.CANCELLED && paidTotal > 0) {
      throw new BadRequestException(
        'Cannot cancel a title that already has payments',
      );
    }

    entity.total_value = data.total_value ?? entity.total_value;
    entity.issue_date = data.issue_date
      ? new Date(data.issue_date)
      : entity.issue_date;
    entity.due_date = data.due_date ? new Date(data.due_date) : entity.due_date;
    entity.category_id = data.category_id ?? entity.category_id;
    entity.supplier_id = data.supplier_id ?? entity.supplier_id;
    entity.payment_method_id = data.payment_method_id ?? entity.payment_method_id;
    entity.bank_account_id = data.bank_account_id ?? entity.bank_account_id;
    entity.description = data.description ?? entity.description;
    entity.observation = data.observation ?? entity.observation;

    if (data.status) {
      entity.status = data.status;
    } else {
      entity.status = this.resolveStatus(installments, entity);
    }

    return this.repository.save(entity);
  }

  private resolveStatus(
    installments: { status: string; due_date: Date; paid_value: number; value: number }[],
    title: Title,
  ): TitleStatusEnum {
    if (!installments.length) {
      return title.status;
    }

    const now = new Date();
    const allPaid = installments.every(
      (inst) =>
        inst.status === TitleInstallmenteStatusEnum.PAID ||
        Number(inst.paid_value) >= Number(inst.value),
    );
    if (allPaid) return TitleStatusEnum.PAID;

    const anyPaid = installments.some(
      (inst) =>
        inst.status === TitleInstallmenteStatusEnum.PARTIAL ||
        inst.status === TitleInstallmenteStatusEnum.PAID ||
        Number(inst.paid_value) > 0,
    );
    const anyOverdue = installments.some(
      (inst) =>
        new Date(inst.due_date) < now &&
        Number(inst.paid_value) < Number(inst.value),
    );

    if (anyOverdue) return TitleStatusEnum.OVERDUE;
    if (anyPaid) return TitleStatusEnum.PARTIAL;
    return TitleStatusEnum.PENDING;
  }
}
