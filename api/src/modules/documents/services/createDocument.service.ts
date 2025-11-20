import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DocumentRepository } from '../repositories/document.repository';
import { CreateDocumentRequest } from '../controller/request/createDocument.request';
import { Document } from '../entities/document.entity';
import { StorageAdapter } from 'src/infra/storage/storage.adapter';
import { STORAGE_ADAPTER } from 'src/infra/storage/storage.provider';
import { Inject } from '@nestjs/common';
import { envConfig } from 'src/infra/env/envConfig';
import { TitleInstallmenteRepository } from 'src/modules/title_installmentes/repositories/titleInstallmente.repository';

@Injectable()
export class CreateDocumentService {
  constructor(
    private readonly repository: DocumentRepository,
    private readonly installmentRepository: TitleInstallmenteRepository,
    @Inject(STORAGE_ADAPTER) private readonly storage: StorageAdapter,
  ) {}

  private validateFile(file?: any) {
    if (!file) throw new BadRequestException('File is required');
    const allowed = ['application/pdf', 'image/jpeg', 'image/png'];
    if (!allowed.includes(file.mimetype)) {
      throw new BadRequestException('File type not allowed (pdf, jpg, png)');
    }
    if (file.size > envConfig.storage.maxFileSizeBytes) {
      throw new BadRequestException('File exceeds size limit');
    }
  }

  async create(data: CreateDocumentRequest, file?: any): Promise<Document> {
    this.validateFile(file);

    const installment = await this.installmentRepository.findById(
      data.title_installment_id,
    );
    if (!installment) {
      throw new NotFoundException('Installment not found');
    }

    const savedFile = await this.storage.save(file.buffer, {
      filename: file.originalname,
      mimeType: file.mimetype,
    });

    const entity = new Document();

    entity.title_installment_id = data.title_installment_id;
    entity.file_path = savedFile.path;
    entity.original_name = file.originalname;
    entity.mime_type = file.mimetype;
    entity.size = file.size;

    return this.repository.save(entity);
  }
}
