import { Injectable, NotFoundException } from '@nestjs/common';
import { TitleInstallmenteRepository } from '../repositories/titleInstallmente.repository';
import { TitleInstallmente } from '../entities/titleInstallmente.entity';

@Injectable()
export class GetTitleInstallmenteService {
  constructor(private readonly repository: TitleInstallmenteRepository) {}

  public async findOne(id: string): Promise<TitleInstallmente> {
    const entity = await this.repository.findById(id);

    if (!entity) {
      throw new NotFoundException('TitleInstallmente not found!');
    }

    return entity;
  }
}
