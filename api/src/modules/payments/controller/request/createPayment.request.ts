import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  IsNumber,
  IsPositive,
  IsDateString,
  IsOptional,
} from 'class-validator';

export class CreatePaymentRequest {
  @ApiProperty({
    description: 'title installment id',
    example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
  })
  @IsString()
  @IsNotEmpty()
  title_installment_id: string;

  @ApiProperty({ description: 'value', example: 250.75 })
  @IsNumber()
  @IsPositive()
  value: number;

  @ApiProperty({
    description: 'sender bank account id',
    example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
  })
  @IsString()
  @IsNotEmpty()
  sender_bank_account_id: string;

  @ApiProperty({
    description: 'receiver bank account id',
    example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
  })
  @IsString()
  @IsNotEmpty()
  receiver_bank_account_id: string;

  @ApiProperty({
    description: 'payment method id',
    example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
  })
  @IsString()
  @IsNotEmpty()
  payment_method_id: string;

  @ApiProperty({
    description: 'paid at date',
    example: '2025-01-05T12:00:00.000Z',
  })
  @IsDateString()
  paid_at: string;

  @ApiPropertyOptional({
    description: 'note',
    example: 'Pagamento via PIX. Comprovante anexado.',
  })
  @IsString()
  @IsOptional()
  note?: string;
}
