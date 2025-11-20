import { PrimaryEntity } from 'src/infra/database/typeorm/primary.entity';
import { Column, Entity } from 'typeorm';

@Entity('payments')
export class Payment extends PrimaryEntity {
  @Column()
  title_installment_id: string;

  @Column({ type: 'decimal' })
  value: number;

  @Column()
  sender_bank_account_id: string;

  @Column({ name: 'receiver_bank_account_id' })
  receiver_bank_account_id: string;

  @Column()
  payment_method_id: string;

  @Column({ type: 'timestamp', name: 'paid_at' })
  paid_at: Date;

  @Column({ type: 'text', nullable: true })
  note: string | null;

  @Column({ type: 'varchar', default: 'registered' })
  status: string;

  @Column({ type: 'timestamp', name: 'conciled_at', nullable: true })
  conciled_at: Date | null;

  @Column({ type: 'varchar', name: 'conciled_by', nullable: true })
  conciled_by: string | null;
}
