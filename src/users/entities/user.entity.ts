import {
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Role } from '../../common/enums/role.enum.js';
import { Sale } from '../../sales/entities/sale.entity.js';

/** Table 1 (Lab 04): owner and cashier accounts used to log in. */
// CHECK rules for this table: see src/database/check-constraints.ts
@Entity('users')
export class User {
  @PrimaryGeneratedColumn({ type: 'int' })
  userId: number;

  @Column({ type: 'varchar', length: 100 })
  fullName: string;

  @Column({ type: 'varchar', length: 30, unique: true })
  username: string;

  /** bcrypt hash. Never selected by default so it is not sent in responses. */
  @Column({ type: 'varchar', length: 255, select: false })
  passwordHash: string;

  @Column({ type: 'varchar', length: 10 })
  role: Role;

  /** One user records many sales (1:M). */
  @OneToMany(() => Sale, (sale) => sale.user)
  sales: Relation<Sale[]>;
}
