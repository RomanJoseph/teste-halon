import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsString, IsNumber, IsBoolean } from 'class-validator';


export class CreateBankAccountRequest {
  @ApiProperty({
    description: 'bank name',
    example: 'example_value'
  })
  @IsString()
  bank_name: string;

  @ApiProperty({
    description: 'bank code',
    example: 'example_value'
  })
  @IsString()
  bank_code: string;

  @ApiProperty({
    description: 'branch number',
    example: 'example_value'
  })
  @IsString()
  branch_number: string;

  @ApiProperty({
    description: 'account number',
    example: 'example_value'
  })
  @IsString()
  account_number: string;

}
