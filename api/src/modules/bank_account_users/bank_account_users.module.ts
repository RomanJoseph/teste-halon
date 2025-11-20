import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { DatabaseModule } from 'src/infra/database/database.module';
import { AuthModule } from '../auth/auth.module';
import { TransactionMiddleware } from 'src/shared/middleware/transaction.middleware';
import { BankAccountUserController } from './controller/bank_account_users.controller';
import { BankAccountUserRepository } from './repositories/bankAccountUser.repository';
import { CreateBankAccountUserService } from './services/createBankAccountUser.service';
import { ListBankAccountUserService } from './services/listBankAccountUser.service';
import { GetBankAccountUserService } from './services/getBankAccountUser.service';
import { UpdateBankAccountUserService } from './services/updateBankAccountUser.service';
import { DeleteBankAccountUserService } from './services/deleteBankAccountUser.service';

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [BankAccountUserController],
  providers: [
    BankAccountUserRepository,
    CreateBankAccountUserService,
    ListBankAccountUserService,
    GetBankAccountUserService,
    UpdateBankAccountUserService,
    DeleteBankAccountUserService,
  ],
})
export class BankAccountUserModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(TransactionMiddleware).forRoutes(BankAccountUserController);
  }
}
