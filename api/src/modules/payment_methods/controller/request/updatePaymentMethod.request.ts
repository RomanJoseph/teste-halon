import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsString, IsNumber, IsBoolean } from 'class-validator';


export class UpdatePaymentMethodRequest {
  @ApiProperty({
    description: 'name',
    example: 'example_value'
  })
  @IsString()
  @IsNotEmpty()
  name: string;

}
