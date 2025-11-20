import { PrimaryEntity } from 'src/infra/database/typeorm/primary.entity';
import { Column, Entity } from 'typeorm';

@Entity('documents')
export class Document extends PrimaryEntity {
  @Column()
  title_installment_id: string;
  @Column()
  file_path: string;

  @Column()
  original_name: string;

  @Column()
  mime_type: string;

  @Column({ type: 'int' })
  size: number;
}
