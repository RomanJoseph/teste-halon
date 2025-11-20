import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { DatabaseModule } from 'src/infra/database/database.module';
import { AuthModule } from '../auth/auth.module';
import { TransactionMiddleware } from 'src/shared/middleware/transaction.middleware';
import { TitleInstallmenteController } from './controller/title_installmentes.controller';
import { TitleInstallmenteRepository } from './repositories/titleInstallmente.repository';
import { CreateTitleInstallmenteService } from './services/createTitleInstallmente.service';
import { ListTitleInstallmenteService } from './services/listTitleInstallmente.service';
import { GetTitleInstallmenteService } from './services/getTitleInstallmente.service';
import { UpdateTitleInstallmenteService } from './services/updateTitleInstallmente.service';
import { DeleteTitleInstallmenteService } from './services/deleteTitleInstallmente.service';
import { TitleRepository } from '../titles/repositories/title.repository';

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [TitleInstallmenteController],
  providers: [
    TitleInstallmenteRepository,
    TitleRepository,
    CreateTitleInstallmenteService,
    ListTitleInstallmenteService,
    GetTitleInstallmenteService,
    UpdateTitleInstallmenteService,
    DeleteTitleInstallmenteService,
  ],
})
export class TitleInstallmenteModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(TransactionMiddleware).forRoutes(TitleInstallmenteController);
  }
}
