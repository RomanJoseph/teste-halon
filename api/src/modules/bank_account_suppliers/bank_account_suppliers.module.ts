import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { DatabaseModule } from 'src/infra/database/database.module';
import { AuthModule } from '../auth/auth.module';
import { TransactionMiddleware } from 'src/shared/middleware/transaction.middleware';
import { BankAccountSupplierController } from './controller/bank_account_suppliers.controller';
import { BankAccountSupplierRepository } from './repositories/bankAccountSupplier.repository';
import { CreateBankAccountSupplierService } from './services/createBankAccountSupplier.service';
import { ListBankAccountSupplierService } from './services/listBankAccountSupplier.service';
import { GetBankAccountSupplierService } from './services/getBankAccountSupplier.service';
import { UpdateBankAccountSupplierService } from './services/updateBankAccountSupplier.service';
import { DeleteBankAccountSupplierService } from './services/deleteBankAccountSupplier.service';

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [BankAccountSupplierController],
  providers: [
    BankAccountSupplierRepository,
    CreateBankAccountSupplierService,
    ListBankAccountSupplierService,
    GetBankAccountSupplierService,
    UpdateBankAccountSupplierService,
    DeleteBankAccountSupplierService,
  ],
})
export class BankAccountSupplierModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(TransactionMiddleware).forRoutes(BankAccountSupplierController);
  }
}
