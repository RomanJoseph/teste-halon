import { BadRequestException, Injectable } from '@nestjs/common';
import { TitleRepository } from '../repositories/title.repository';
import { CreateTitleRequest } from '../controller/request/createTitle.request';
import { Title } from '../entities/title.entity';
import { TitleStatusEnum } from '../enum/titleStatus.enum';
import { TitleInstallmenteRepository } from 'src/modules/title_installmentes/repositories/titleInstallmente.repository';
import { TitleInstallmenteStatusEnum } from 'src/modules/title_installmentes/enum/titleInstallmenteStatus.enum';

@Injectable()
export class CreateTitleService {
  constructor(
    private readonly repository: TitleRepository,
    private readonly installmentRepository: TitleInstallmenteRepository,
  ) {}

  async create(data: CreateTitleRequest): Promise<Title> {
    if (
      data.installments?.length &&
      Math.abs(
        data.installments.reduce((sum, item) => sum + Number(item.value), 0) -
          Number(data.total_value),
      ) > 0.0001
    ) {
      throw new BadRequestException(
        'Sum of installments must be equal to total_value',
      );
    }

    const entity = new Title();
    entity.direction = data.direction;
    entity.status = TitleStatusEnum.PENDING;
    entity.total_value = data.total_value;
    entity.issue_date = new Date(data.issue_date);
    entity.due_date = new Date(data.due_date);
    entity.paid_at = null;
    entity.category_id = data.category_id ?? null;
    entity.supplier_id = data.supplier_id ?? null;
    entity.payment_method_id = data.payment_method_id ?? null;
    entity.bank_account_id = data.bank_account_id ?? null;
    entity.description = data.description ?? null;
    entity.observation = data.observation ?? null;

    const saved = await this.repository.save(entity);

    const installmentsPayload = data.installments?.length
      ? data.installments
      : [
          {
            value: data.total_value,
            due_date: data.due_date,
          },
        ];
    const installments = installmentsPayload.map((item) =>
      this.installmentRepository.create({
        title_id: saved.id,
        value: item.value,
        paid_value: 0,
        status: TitleInstallmenteStatusEnum.PENDING,
        due_date: new Date(item.due_date),
        paid_at: null,
      }),
    );
    await this.installmentRepository.save(installments);

    return saved;
  }
}
