import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { UtangStatus } from '../../common/enums/utang-status.enum.js';
import { DecimalTransformer } from '../../common/transformers/decimal.transformer.js';
import { Customer } from '../../customers/entities/customer.entity.js';
import { Sale } from '../../sales/entities/sale.entity.js';

/** Table 6 (Lab 04): debts of customers from sales paid later. */
// CHECK rules for this table: see src/database/check-constraints.ts
@Entity('utang')
export class Utang {
  @PrimaryGeneratedColumn({ type: 'int' })
  utangId: number;

  /** FK -> customers.customerId (customer who owes). */
  @Column({ type: 'int' })
  customerId: number;

  /**
   * FK -> sales.saleId. UNIQUE because one sale has at most one utang record
   * (the unique index is created by the @OneToOne relation below).
   */
  @Column({ type: 'int' })
  saleId: number;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    transformer: DecimalTransformer,
  })
  amountDue: number;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    default: 0,
    transformer: DecimalTransformer,
  })
  amountPaid: number;

  @Column({ type: 'date' })
  dueDate: string;

  @Column({ type: 'varchar', length: 6, default: UtangStatus.Unpaid })
  status: UtangStatus;

  /** Many utang records belong to one customer (M:1). */
  @ManyToOne(() => Customer, (customer) => customer.utangRecords, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'customerId' })
  customer: Relation<Customer>;

  /** One utang record belongs to one sale (1:1). */
  @OneToOne(() => Sale, (sale) => sale.utang, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'saleId' })
  sale: Relation<Sale>;
}
