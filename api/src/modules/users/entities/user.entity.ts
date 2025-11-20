import { PrimaryEntity } from 'src/infra/database/typeorm/primary.entity';
import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { UserRoleEnum } from '../enum/userRole.enum';

@Entity('users')
export class User extends PrimaryEntity {
  @Column()
  name: string;

  @Column({ unique: true })
  login: string;

  @Column()
  password: string;
}
