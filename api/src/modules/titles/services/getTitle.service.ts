import { Injectable, NotFoundException } from '@nestjs/common';
import { TitleRepository } from '../repositories/title.repository';
import { Title } from '../entities/title.entity';

@Injectable()
export class GetTitleService {
  constructor(private readonly repository: TitleRepository) {}

  public async findOne(id: string): Promise<Title> {
    const entity = await this.repository.findById(id);

    if (!entity) {
      throw new NotFoundException('Title not found!');
    }

    return entity;
  }
}
