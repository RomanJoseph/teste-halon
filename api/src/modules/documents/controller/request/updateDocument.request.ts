import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class UpdateDocumentRequest {
  @ApiPropertyOptional({
    description: 'title installment id',
    example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
  })
  @IsString()
  @IsOptional()
  title_installment_id?: string;
}
