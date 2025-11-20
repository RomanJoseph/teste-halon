import { Module } from '@nestjs/common';
import { DatabaseModule } from './infra/database/database.module';
import { AuthModule } from './modules/auth/auth.module';
import { BankAccountModule } from './modules/bank_accounts/bank_accounts.module';
import { BankAccountSupplierModule } from './modules/bank_account_suppliers/bank_account_suppliers.module';
import { BankAccountUserModule } from './modules/bank_account_users/bank_account_users.module';
import { DocumentModule } from './modules/documents/documents.module';
import { PaymentMethodModule } from './modules/payment_methods/payment_methods.module';
import { PaymentModule } from './modules/payments/payments.module';
import { SupplierModule } from './modules/suppliers/suppliers.module';
import { TitleInstallmenteModule } from './modules/title_installmentes/title_installmentes.module';
import { TitleModule } from './modules/titles/titles.module';
import { UsersModule } from './modules/users/users.module';
import { CategoryModule } from './modules/categories/categories.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';

@Module({
  imports: [
    AuthModule,
    BankAccountModule,
    BankAccountSupplierModule,
    BankAccountUserModule,
    DatabaseModule,
    DocumentModule,
    PaymentMethodModule,
    PaymentModule,
    SupplierModule,
    TitleInstallmenteModule,
    TitleModule,
    CategoryModule,
    UsersModule,
    AnalyticsModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
