import { PrimaryEntity } from 'src/infra/database/typeorm/primary.entity';
import { Column, Entity } from 'typeorm';

@Entity('bank_account_suppliers')
export class BankAccountSupplier extends PrimaryEntity {
  @Column()
  supplier_id: string;
  @Column()
  bank_account_id: string;

}
