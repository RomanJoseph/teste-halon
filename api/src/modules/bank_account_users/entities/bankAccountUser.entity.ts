import { PrimaryEntity } from 'src/infra/database/typeorm/primary.entity';
import { Column, Entity } from 'typeorm';

@Entity('bank_account_users')
export class BankAccountUser extends PrimaryEntity {
  @Column()
  user_id: string;
  @Column()
  bank_account_id: string;

}
