import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  IsNumber,
  IsPositive,
  IsDateString,
  IsOptional,
} from 'class-validator';

export class UpdatePaymentRequest {
  @ApiPropertyOptional({
    description: 'value',
    example: 250.75,
  })
  @IsNumber()
  @IsPositive()
  @IsOptional()
  value?: number;

  @ApiPropertyOptional({
    description: 'sender bank account id',
    example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
  })
  @IsString()
  @IsOptional()
  sender_bank_account_id?: string;

  @ApiPropertyOptional({
    description: 'receiver bank account id',
    example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
  })
  @IsString()
  @IsOptional()
  receiver_bank_account_id?: string;

  @ApiPropertyOptional({
    description: 'payment method id',
    example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
  })
  @IsString()
  @IsOptional()
  payment_method_id?: string;

  @ApiPropertyOptional({
    description: 'paid at date',
    example: '2025-01-05T12:00:00.000Z',
  })
  @IsDateString()
  @IsOptional()
  paid_at?: string;

  @ApiPropertyOptional({
    description: 'note',
    example: 'Atualizado após conciliação',
  })
  @IsString()
  @IsOptional()
  note?: string;
}
