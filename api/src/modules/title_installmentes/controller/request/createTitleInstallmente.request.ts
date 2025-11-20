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

export class CreateTitleInstallmenteRequest {
  @ApiProperty({
    description: 'title id',
    example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
  })
  @IsString()
  title_id: string;

  @ApiProperty({
    description: 'value',
    example: 500.5,
  })
  @IsNumber()
  @IsPositive()
  value: number;

  @ApiProperty({
    description: 'status',
    example: TitleInstallmenteStatusEnum.PENDING,
    enum: TitleInstallmenteStatusEnum,
    required: false,
  })
  @IsEnum(TitleInstallmenteStatusEnum)
  @IsOptional()
  status?: TitleInstallmenteStatusEnum;

  @ApiProperty({
    description: 'due date',
    example: '2025-09-01',
  })
  @IsDateString()
  due_date: string;
}
