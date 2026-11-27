import {
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Sale } from '../../sales/entities/sale.entity.js';
import { Utang } from '../../utang/entities/utang.entity.js';

/** Table 3 (Lab 04): customers who buy on utang or get SMS reminders. */
@Entity('customers')
export class Customer {
  @PrimaryGeneratedColumn({ type: 'int' })
  customerId: number;

  @Column({ type: 'varchar', length: 100 })
  customerName: string;

  /** 11-digit mobile number, e.g. 09123456789. */
  @Column({ type: 'varchar', length: 11, unique: true })
  phoneNumber: string;

  /** One customer has many sales (1:M). */
  @OneToMany(() => Sale, (sale) => sale.customer)
  sales: Relation<Sale[]>;

  /** One customer has many utang records (1:M). */
  @OneToMany(() => Utang, (utang) => utang.customer)
  utangRecords: Relation<Utang[]>;
}
