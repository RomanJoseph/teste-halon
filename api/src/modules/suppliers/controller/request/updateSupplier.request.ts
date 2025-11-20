import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class UpdateSupplierRequest {
  @ApiPropertyOptional({
    description: 'name',
    example: 'Fornecedor A',
  })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({
    description: 'notes',
    example: 'Observações adicionais',
  })
  @IsString()
  @IsOptional()
  notes?: string;
}
