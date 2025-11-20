import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsString,
  IsNumber,
  IsOptional,
  IsDateString,
  IsPositive,
} from 'class-validator';
import { TitleInstallmenteStatusEnum } from '../../enum/titleInstallmenteStatus.enum';

export class UpdateTitleInstallmenteRequest {
  @ApiProperty({
    description: 'title id',
    example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
    })
  @IsString()
  title_id: string;

  @ApiProperty({
    description: 'value',
    example: 500,
    required: false,
  })
  @IsNumber()
  @IsPositive()
  @IsOptional()
  value?: number;

  @ApiProperty({
    description: 'status',
    example: TitleInstallmenteStatusEnum.PAID,
    enum: TitleInstallmenteStatusEnum,
    required: false,
  })
  @IsEnum(TitleInstallmenteStatusEnum)
  @IsOptional()
  status?: TitleInstallmenteStatusEnum;

  @ApiProperty({
    description: 'due date',
    example: '2025-09-01',
    required: false,
  })
  @IsDateString()
  @IsOptional()
  due_date?: string;
}
