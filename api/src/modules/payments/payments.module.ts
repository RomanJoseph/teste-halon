import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { DatabaseModule } from 'src/infra/database/database.module';
import { AuthModule } from '../auth/auth.module';
import { TransactionMiddleware } from 'src/shared/middleware/transaction.middleware';
import { PaymentController } from './controller/payments.controller';
import { PaymentRepository } from './repositories/payment.repository';
import { CreatePaymentService } from './services/createPayment.service';
import { ListPaymentService } from './services/listPayment.service';
import { GetPaymentService } from './services/getPayment.service';
import { UpdatePaymentService } from './services/updatePayment.service';
import { DeletePaymentService } from './services/deletePayment.service';
import { TitleInstallmenteRepository } from '../title_installmentes/repositories/titleInstallmente.repository';
import { TitleRepository } from '../titles/repositories/title.repository';
import { ConciliatePaymentService } from './services/conciliatePayment.service';
import { VoidPaymentService } from './services/voidPayment.service';

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [PaymentController],
  providers: [
    PaymentRepository,
    TitleInstallmenteRepository,
    TitleRepository,
    CreatePaymentService,
    ListPaymentService,
    GetPaymentService,
    UpdatePaymentService,
    DeletePaymentService,
    ConciliatePaymentService,
    VoidPaymentService,
  ],
  exports: [PaymentRepository],
})
export class PaymentModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(TransactionMiddleware).forRoutes(PaymentController);
  }
}
