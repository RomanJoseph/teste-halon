import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { DatabaseModule } from 'src/infra/database/database.module';
import { AuthModule } from '../auth/auth.module';
import { TransactionMiddleware } from 'src/shared/middleware/transaction.middleware';
import { DocumentController } from './controller/documents.controller';
import { DocumentRepository } from './repositories/document.repository';
import { CreateDocumentService } from './services/createDocument.service';
import { ListDocumentService } from './services/listDocument.service';
import { GetDocumentService } from './services/getDocument.service';
import { UpdateDocumentService } from './services/updateDocument.service';
import { DeleteDocumentService } from './services/deleteDocument.service';
import { LocalStorageAdapter } from 'src/infra/storage/local.storage';
import { STORAGE_ADAPTER } from 'src/infra/storage/storage.provider';
import { TitleInstallmenteRepository } from '../title_installmentes/repositories/titleInstallmente.repository';

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [DocumentController],
  providers: [
    DocumentRepository,
    TitleInstallmenteRepository,
    LocalStorageAdapter,
    { provide: STORAGE_ADAPTER, useExisting: LocalStorageAdapter },
    CreateDocumentService,
    ListDocumentService,
    GetDocumentService,
    UpdateDocumentService,
    DeleteDocumentService,
  ],
})
export class DocumentModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(TransactionMiddleware).forRoutes(DocumentController);
  }
}
