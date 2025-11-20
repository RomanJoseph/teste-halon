import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { CategoryTypeEnum } from '../../enum/categoryType.enum';

export class CreateCategoryRequest {
  @ApiProperty({ description: 'Category name', example: 'Aluguel' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({
    description: 'Type of category',
    enum: CategoryTypeEnum,
    example: CategoryTypeEnum.OUT,
  })
  @IsEnum(CategoryTypeEnum)
  @IsOptional()
  type?: CategoryTypeEnum;
}
