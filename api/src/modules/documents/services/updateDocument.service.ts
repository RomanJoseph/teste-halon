import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DocumentRepository } from '../repositories/document.repository';
import { UpdateDocumentRequest } from '../controller/request/updateDocument.request';
import { Document } from '../entities/document.entity';
import { StorageAdapter } from 'src/infra/storage/storage.adapter';
import { STORAGE_ADAPTER } from 'src/infra/storage/storage.provider';
import { TitleInstallmenteRepository } from 'src/modules/title_installmentes/repositories/titleInstallmente.repository';
import { envConfig } from 'src/infra/env/envConfig';

@Injectable()
export class UpdateDocumentService {
  constructor(
    private readonly repository: DocumentRepository,
    private readonly installmentRepository: TitleInstallmenteRepository,
    @Inject(STORAGE_ADAPTER) private readonly storage: StorageAdapter,
  ) {}

  private validateFile(file?: any) {
    if (!file) return;
    const allowed = ['application/pdf', 'image/jpeg', 'image/png'];
    if (!allowed.includes(file.mimetype)) {
      throw new BadRequestException('File type not allowed (pdf, jpg, png)');
    }
    if (file.size > envConfig.storage.maxFileSizeBytes) {
      throw new BadRequestException('File exceeds size limit');
    }
  }

  async update(
    id: string,
    data: UpdateDocumentRequest,
    file?: any,
  ): Promise<Document> {
    const entity = await this.repository.findById(id);

    if (!entity) {
      throw new NotFoundException('Document not found!');
    }

    if (data.title_installment_id) {
      const installment = await this.installmentRepository.findById(
        data.title_installment_id,
      );
      if (!installment) throw new NotFoundException('Installment not found');
      entity.title_installment_id = data.title_installment_id;
    }

    this.validateFile(file);
    if (file) {
      // delete old file
      if (entity.file_path) {
        await this.storage.delete(entity.file_path);
      }
      const savedFile = await this.storage.save(file.buffer, {
        filename: file.originalname,
        mimeType: file.mimetype,
      });
      entity.file_path = savedFile.path;
      entity.original_name = file.originalname;
      entity.mime_type = file.mimetype;
      entity.size = file.size;
    }

    return this.repository.save(entity);
  }
}
