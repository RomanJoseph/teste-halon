import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsOptional,
  IsString,
  IsNumber,
  IsDateString,
  IsPositive,
} from 'class-validator';
import { TitleStatusEnum } from '../../enum/titleStatus.enum';

export class UpdateTitleRequest {
  @ApiPropertyOptional({
    description: 'status',
    example: TitleStatusEnum.CANCELLED,
    enum: TitleStatusEnum,
  })
  @IsEnum(TitleStatusEnum)
  @IsOptional()
  status?: TitleStatusEnum;

  @ApiPropertyOptional({ description: 'total value', example: 1800 })
  @IsNumber()
  @IsPositive()
  @IsOptional()
  total_value?: number;

  @ApiPropertyOptional({ description: 'issue date', example: '2025-01-01' })
  @IsDateString()
  @IsOptional()
  issue_date?: string;

  @ApiPropertyOptional({ description: 'due date', example: '2025-01-10' })
  @IsDateString()
  @IsOptional()
  due_date?: string;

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
}
