import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsString, IsNumber, IsBoolean } from 'class-validator';


export class UpdateBankAccountUserRequest {
  @ApiProperty({
    description: 'bank account id',
    example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479'
  })
  @IsString()
  @IsNotEmpty()
  bank_account_id: string;

}
