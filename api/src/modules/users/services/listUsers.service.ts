import { Injectable } from '@nestjs/common';
import { UserRepository } from '../repositories/user.repository';
import { IFilterResponse } from 'src/shared/helpers/filters/IFilterResponse';
import { User } from '../entities/user.entity';
import { IFilterQuery } from 'src/shared/helpers/filters/typeorm/FilterBuilder';

@Injectable()
export class ListUsersService {
  constructor(private readonly repository: UserRepository) {}

  public async execute(query: IFilterQuery): Promise<IFilterResponse<User>> {
    const [result, total] = await this.repository.findAll(query);

    return {
      result,
      total,
      total_page: Math.ceil(total / (query.per_page || 10)),
    };
  }
}
