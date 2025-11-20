import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { DatabaseModule } from 'src/infra/database/database.module';
import { AuthModule } from '../auth/auth.module';
import { TransactionMiddleware } from 'src/shared/middleware/transaction.middleware';
import { SupplierController } from './controller/suppliers.controller';
import { SupplierRepository } from './repositories/supplier.repository';
import { CreateSupplierService } from './services/createSupplier.service';
import { ListSupplierService } from './services/listSupplier.service';
import { GetSupplierService } from './services/getSupplier.service';
import { UpdateSupplierService } from './services/updateSupplier.service';
import { DeleteSupplierService } from './services/deleteSupplier.service';

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [SupplierController],
  providers: [
    SupplierRepository,
    CreateSupplierService,
    ListSupplierService,
    GetSupplierService,
    UpdateSupplierService,
    DeleteSupplierService,
  ],
})
export class SupplierModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(TransactionMiddleware).forRoutes(SupplierController);
  }
}
