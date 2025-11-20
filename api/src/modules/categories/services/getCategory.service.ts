import { Injectable, NotFoundException } from '@nestjs/common';
import { CategoryRepository } from '../repositories/category.repository';
import { Category } from '../entities/category.entity';

@Injectable()
export class GetCategoryService {
  constructor(private readonly repository: CategoryRepository) {}

  async findOne(id: string): Promise<Category> {
    const entity = await this.repository.findById(id);
    if (!entity) {
      throw new NotFoundException('Category not found');
    }
    return entity;
  }
}
