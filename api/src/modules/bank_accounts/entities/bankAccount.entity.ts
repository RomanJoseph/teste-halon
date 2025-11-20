import { PrimaryEntity } from 'src/infra/database/typeorm/primary.entity';
import { Column, Entity } from 'typeorm';

@Entity('bank_accounts')
export class BankAccount extends PrimaryEntity {
  @Column()
  bank_name: string;
  @Column()
  bank_code: string;
  @Column()
  branch_number: string;
  @Column()
  account_number: string;

}
