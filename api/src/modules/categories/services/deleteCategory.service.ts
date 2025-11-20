import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CategoryRepository } from '../repositories/category.repository';
import { TitleRepository } from 'src/modules/titles/repositories/title.repository';

@Injectable()
export class DeleteCategoryService {
  constructor(
    private readonly repository: CategoryRepository,
    private readonly titleRepository: TitleRepository,
  ) {}

  public async delete(id: string): Promise<void> {
    const category = await this.repository.findById(id);
    if (!category) {
      throw new NotFoundException('Category not found');
    }

    const titleUsing = await this.titleRepository.findOne({
      where: { category_id: id },
    });
    if (titleUsing) {
      throw new BadRequestException(
        'Cannot delete a category linked to titles',
      );
    }

    await this.repository.delete(id);
  }
}
