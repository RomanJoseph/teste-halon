import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { DatabaseModule } from 'src/infra/database/database.module';
import { AuthModule } from '../auth/auth.module';
import { TransactionMiddleware } from 'src/shared/middleware/transaction.middleware';
import { BankAccountController } from './controller/bank_accounts.controller';
import { BankAccountRepository } from './repositories/bankAccount.repository';
import { CreateBankAccountService } from './services/createBankAccount.service';
import { ListBankAccountService } from './services/listBankAccount.service';
import { GetBankAccountService } from './services/getBankAccount.service';
import { UpdateBankAccountService } from './services/updateBankAccount.service';
import { DeleteBankAccountService } from './services/deleteBankAccount.service';

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [BankAccountController],
  providers: [
    BankAccountRepository,
    CreateBankAccountService,
    ListBankAccountService,
    GetBankAccountService,
    UpdateBankAccountService,
    DeleteBankAccountService,
  ],
})
export class BankAccountModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(TransactionMiddleware).forRoutes(BankAccountController);
  }
}
