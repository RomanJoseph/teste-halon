import { Inject, Injectable } from '@nestjs/common';
import { PrimaryRepository } from 'src/infra/database/typeorm/primary.repository';
import { TRANSACTIONAL_ENTITY_MANAGER } from 'src/infra/database/typeorm/transactional-entity-manager.provider';
import { EntityManager } from 'typeorm';
import { PaymentMethod } from '../entities/paymentMethod.entity';

@Injectable()
export class PaymentMethodRepository extends PrimaryRepository<PaymentMethod> {
  constructor(
    @Inject(TRANSACTIONAL_ENTITY_MANAGER) entityManager: EntityManager,
  ) {
    super(PaymentMethod, entityManager);
  }
}
