import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsNotEmpty,
  IsString,
  IsNumber,
  IsOptional,
  IsDateString,
  ValidateNested,
  IsPositive,
  IsArray,
} from 'class-validator';
import { Type } from 'class-transformer';
import { TitleDirectionEnum } from '../../enum/titleDirection.enum';

class CreateTitleInstallmentItem {
  @ApiProperty({ description: 'due date', example: '2025-01-10' })
  @IsDateString()
  due_date: string;

  @ApiProperty({ description: 'installment value', example: 500 })
  @IsNumber()
  @IsPositive()
  value: number;
}

export class CreateTitleRequest {
  @ApiProperty({
    description: 'direction',
    example: TitleDirectionEnum.IN,
    enum: TitleDirectionEnum,
  })
  @IsEnum(TitleDirectionEnum)
  @IsNotEmpty()
  direction: TitleDirectionEnum;

  @ApiProperty({ description: 'total value', example: 1500 })
  @IsNumber()
  @IsPositive()
  total_value: number;

  @ApiProperty({ description: 'issue date', example: '2025-01-01' })
  @IsDateString()
  issue_date: string;

  @ApiProperty({ description: 'due date', example: '2025-01-10' })
  @IsDateString()
  due_date: string;

  @ApiPropertyOptional({ description: 'category id', example: 'uuid' })
  @IsString()
  @IsOptional()
  category_id?: string;

  @ApiPropertyOptional({ description: 'supplier/client id', example: 'uuid' })
  @IsString()
  @IsOptional()
  supplier_id?: string;

  @ApiPropertyOptional({ description: 'payment method id', example: 'uuid' })
  @IsString()
  @IsOptional()
  payment_method_id?: string;

  @ApiPropertyOptional({ description: 'bank account id', example: 'uuid' })
  @IsString()
  @IsOptional()
  bank_account_id?: string;

  @ApiPropertyOptional({ description: 'short description', example: 'Mensalidade' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ description: 'observation', example: 'pagamento via PIX' })
  @IsString()
  @IsOptional()
  observation?: string;

  @ApiPropertyOptional({
    description: 'optional installments; sum must equal total_value',
    type: [CreateTitleInstallmentItem],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateTitleInstallmentItem)
  @IsOptional()
  installments?: CreateTitleInstallmentItem[];
}
