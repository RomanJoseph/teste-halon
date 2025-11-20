import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsString, IsNumber, IsBoolean } from 'class-validator';


export class CreateBankAccountSupplierRequest {
  @ApiProperty({
    description: 'supplier id',
    example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479'
  })
  @IsString()
  @IsNotEmpty()
  supplier_id: string;

  @ApiProperty({
    description: 'bank account id',
    example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479'
  })
  @IsString()
  @IsNotEmpty()
  bank_account_id: string;

}
