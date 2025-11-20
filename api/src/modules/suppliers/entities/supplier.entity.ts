import { PrimaryEntity } from 'src/infra/database/typeorm/primary.entity';
import { Column, Entity, Unique } from 'typeorm';

@Entity('suppliers')
@Unique(['name'])
export class Supplier extends PrimaryEntity {
  @Column()
  name: string;

  @Column({ type: 'text', nullable: true })
  notes: string | null;
}
