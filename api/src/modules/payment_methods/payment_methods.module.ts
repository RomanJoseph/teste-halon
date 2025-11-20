import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { DatabaseModule } from 'src/infra/database/database.module';
import { AuthModule } from '../auth/auth.module';
import { TransactionMiddleware } from 'src/shared/middleware/transaction.middleware';
import { PaymentMethodController } from './controller/payment_methods.controller';
import { PaymentMethodRepository } from './repositories/paymentMethod.repository';
import { CreatePaymentMethodService } from './services/createPaymentMethod.service';
import { ListPaymentMethodService } from './services/listPaymentMethod.service';
import { GetPaymentMethodService } from './services/getPaymentMethod.service';
import { UpdatePaymentMethodService } from './services/updatePaymentMethod.service';
import { DeletePaymentMethodService } from './services/deletePaymentMethod.service';

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [PaymentMethodController],
  providers: [
    PaymentMethodRepository,
    CreatePaymentMethodService,
    ListPaymentMethodService,
    GetPaymentMethodService,
    UpdatePaymentMethodService,
    DeletePaymentMethodService,
  ],
})
export class PaymentMethodModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(TransactionMiddleware).forRoutes(PaymentMethodController);
  }
}
