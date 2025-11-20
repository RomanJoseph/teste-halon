import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { DatabaseModule } from 'src/infra/database/database.module';
import { AuthModule } from '../auth/auth.module';
import { TransactionMiddleware } from 'src/shared/middleware/transaction.middleware';
import { TitleController } from './controller/titles.controller';
import { TitleRepository } from './repositories/title.repository';
import { CreateTitleService } from './services/createTitle.service';
import { ListTitleService } from './services/listTitle.service';
import { GetTitleService } from './services/getTitle.service';
import { UpdateTitleService } from './services/updateTitle.service';
import { DeleteTitleService } from './services/deleteTitle.service';
import { TitleInstallmenteRepository } from '../title_installmentes/repositories/titleInstallmente.repository';
import { PaymentRepository } from '../payments/repositories/payment.repository';

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [TitleController],
  providers: [
    TitleRepository,
    TitleInstallmenteRepository,
    PaymentRepository,
    CreateTitleService,
    ListTitleService,
    GetTitleService,
    UpdateTitleService,
    DeleteTitleService,
  ],
})
export class TitleModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(TransactionMiddleware).forRoutes(TitleController);
  }
}
