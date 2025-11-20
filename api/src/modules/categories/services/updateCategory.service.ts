import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CategoryRepository } from '../repositories/category.repository';
import { UpdateCategoryRequest } from '../controller/request/updateCategory.request';
import { Category } from '../entities/category.entity';

@Injectable()
export class UpdateCategoryService {
  constructor(private readonly repository: CategoryRepository) {}

  async update(id: string, data: UpdateCategoryRequest): Promise<Category> {
    const entity = await this.repository.findById(id);
    if (!entity) {
      throw new NotFoundException('Category not found');
    }

    if (data.name && data.name !== entity.name) {
      const duplicate = await this.repository.findOne({
        where: { name: data.name },
      });
      if (duplicate) {
        throw new BadRequestException('Category name already exists');
      }
    }

    entity.name = data.name ?? entity.name;
    entity.type = data.type ?? entity.type;

    return this.repository.save(entity);
  }
}
