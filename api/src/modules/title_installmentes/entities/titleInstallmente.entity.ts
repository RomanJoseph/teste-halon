import { PrimaryEntity } from 'src/infra/database/typeorm/primary.entity';
import { Column, Entity } from 'typeorm';

@Entity('title_installmentes')
export class TitleInstallmente extends PrimaryEntity {
  @Column()
  title_id: string;

  @Column({ type: 'decimal' })
  value: number;

  @Column({ type: 'decimal', name: 'paid_value', default: 0 })
  paid_value: number;

  @Column({ type: 'varchar' })
  status: string;

  @Column({ type: 'date' })
  due_date: Date;

  @Column({ type: 'timestamp', name: 'paid_at', nullable: true })
  paid_at: Date | null;
}
