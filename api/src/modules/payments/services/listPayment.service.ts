import { Injectable } from '@nestjs/common';
import { IFilterResponse } from 'src/shared/helpers/filters/IFilterResponse';
import { IFilterQuery } from 'src/shared/helpers/filters/typeorm/FilterBuilder';
import { PaymentRepository } from '../repositories/payment.repository';
import { Payment } from '../entities/payment.entity';

@Injectable()
export class ListPaymentService {
  constructor(private readonly repository: PaymentRepository) {}

  public async execute(query: IFilterQuery): Promise<IFilterResponse<Payment>> {
    const [result, total] = await this.repository.findAll(query);

    return {
      result,
      total,
      total_page: Math.ceil(total / (query.per_page || 10)),
    };
  }
}
