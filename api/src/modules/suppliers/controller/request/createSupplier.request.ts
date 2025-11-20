import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateSupplierRequest {
  @ApiProperty({
    description: 'name',
    example: 'Fornecedor A',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({
    description: 'notes',
    example: 'Observações adicionais',
  })
  @IsString()
  @IsOptional()
  notes?: string;
}
