import { PrimaryEntity } from 'src/infra/database/typeorm/primary.entity';
import { Column, Entity, Unique } from 'typeorm';

@Entity('categories')
@Unique(['name'])
export class Category extends PrimaryEntity {
  @Column()
  name: string;

  @Column({ type: 'varchar', default: 'both' })
  type: string;
}
