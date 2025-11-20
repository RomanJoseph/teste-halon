import { PrimaryEntity } from 'src/infra/database/typeorm/primary.entity';
import { Column, Entity } from 'typeorm';
import { TitleStatusEnum } from '../enum/titleStatus.enum';

@Entity('titles')
export class Title extends PrimaryEntity {
  @Column({ type: 'varchar' })
  direction: string;

  @Column({ type: 'varchar' })
  status: TitleStatusEnum;

  @Column({ type: 'decimal', name: 'total_value' })
  total_value: number;

  @Column({ type: 'date', name: 'issue_date' })
  issue_date: Date;

  @Column({ type: 'date', name: 'due_date' })
  due_date: Date;

  @Column({ type: 'timestamp', name: 'paid_at', nullable: true })
  paid_at: Date | null;

  @Column({ type: 'varchar', name: 'category_id', nullable: true })
  category_id: string | null;

  @Column({ type: 'varchar', name: 'supplier_id', nullable: true })
  supplier_id: string | null;

  @Column({ type: 'varchar', name: 'payment_method_id', nullable: true })
  payment_method_id: string | null;

  @Column({ type: 'varchar', name: 'bank_account_id', nullable: true })
  bank_account_id: string | null;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'text', nullable: true })
  observation: string | null;
}
