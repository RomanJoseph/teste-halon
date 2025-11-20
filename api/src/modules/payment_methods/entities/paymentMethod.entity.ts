import { PrimaryEntity } from 'src/infra/database/typeorm/primary.entity';
import { Column, Entity } from 'typeorm';

@Entity('payment_methods')
export class PaymentMethod extends PrimaryEntity {
  @Column()
  name: string;

}
