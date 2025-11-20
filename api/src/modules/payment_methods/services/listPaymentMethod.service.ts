import { Injectable } from '@nestjs/common';
import { IFilterResponse } from 'src/shared/helpers/filters/IFilterResponse';
import { IFilterQuery } from 'src/shared/helpers/filters/typeorm/FilterBuilder';
import { PaymentMethodRepository } from '../repositories/paymentMethod.repository';
import { PaymentMethod } from '../entities/paymentMethod.entity';

@Injectable()
export class ListPaymentMethodService {
  constructor(private readonly repository: PaymentMethodRepository) {}

  public async execute(query: IFilterQuery): Promise<IFilterResponse<PaymentMethod>> {
    const [result, total] = await this.repository.findAll(query);

    return {
      result,
      total,
      total_page: Math.ceil(total / (query.per_page || 10)),
    };
  }
}
