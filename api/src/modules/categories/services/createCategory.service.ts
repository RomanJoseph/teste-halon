import { BadRequestException, Injectable } from '@nestjs/common';
import { CategoryRepository } from '../repositories/category.repository';
import { CreateCategoryRequest } from '../controller/request/createCategory.request';
import { Category } from '../entities/category.entity';
import { CategoryTypeEnum } from '../enum/categoryType.enum';

@Injectable()
export class CreateCategoryService {
  constructor(private readonly repository: CategoryRepository) {}

  async create(data: CreateCategoryRequest): Promise<Category> {
    const existing = await this.repository.findOne({
      where: { name: data.name },
    });
    if (existing) {
      throw new BadRequestException('Category name already exists');
    }

    const entity = new Category();
    entity.name = data.name;
    entity.type = data.type ?? CategoryTypeEnum.BOTH;

    return this.repository.save(entity);
  }
}
