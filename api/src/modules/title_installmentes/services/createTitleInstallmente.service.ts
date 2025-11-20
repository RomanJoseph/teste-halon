import { BadRequestException, Injectable } from '@nestjs/common';
import { TitleInstallmenteRepository } from '../repositories/titleInstallmente.repository';
import { CreateTitleInstallmenteRequest } from '../controller/request/createTitleInstallmente.request';
import { TitleInstallmente } from '../entities/titleInstallmente.entity';
import { TitleInstallmenteStatusEnum } from '../enum/titleInstallmenteStatus.enum';

@Injectable()
export class CreateTitleInstallmenteService {
  constructor(private readonly repository: TitleInstallmenteRepository) {}

  async create(data: CreateTitleInstallmenteRequest): Promise<TitleInstallmente> {
    if (data.value <= 0) {
      throw new BadRequestException('Installment value must be positive');
    }

    const entity = new TitleInstallmente();

    entity.title_id = data.title_id;
    entity.value = data.value;
    entity.paid_value = 0;
    entity.status = data.status ?? TitleInstallmenteStatusEnum.PENDING;
    entity.due_date = new Date(data.due_date);
    entity.paid_at = null;

    return this.repository.save(entity);
  }
}
