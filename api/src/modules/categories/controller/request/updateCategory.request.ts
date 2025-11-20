import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { CategoryTypeEnum } from '../../enum/categoryType.enum';

export class UpdateCategoryRequest {
  @ApiPropertyOptional({ description: 'Category name', example: 'Aluguel' })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({
    description: 'Type of category',
    enum: CategoryTypeEnum,
    example: CategoryTypeEnum.OUT,
  })
  @IsEnum(CategoryTypeEnum)
  @IsOptional()
  type?: CategoryTypeEnum;
}
