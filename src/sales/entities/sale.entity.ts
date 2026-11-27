import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { PaymentType } from '../../common/enums/payment-type.enum.js';
import { DecimalTransformer } from '../../common/transformers/decimal.transformer.js';
import { Customer } from '../../customers/entities/customer.entity.js';
import { User } from '../../users/entities/user.entity.js';
import { Utang } from '../../utang/entities/utang.entity.js';
import { SaleItem } from './sale-item.entity.js';

/** Table 4 (Lab 04): each sale made at the store. */
// CHECK rules for this table: see src/database/check-constraints.ts
@Entity('sales')
export class Sale {
  @PrimaryGeneratedColumn({ type: 'int' })
  saleId: number;

  /** FK -> users.userId (the user who recorded the sale). */
  @Column({ type: 'int' })
  userId: number;

  /** FK -> customers.customerId. NULL for a cash sale with no name. */
  @Column({ type: 'int', nullable: true })
  customerId: number | null;

  @CreateDateColumn({ type: 'datetime' })
  saleDate: Date;

  @Column({ type: 'varchar', length: 5 })
  paymentType: PaymentType;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    transformer: DecimalTransformer,
  })
  totalAmount: number;

  /** Many sales are recorded by one user (M:1). */
  @ManyToOne(() => User, (user) => user.sales, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'userId' })
  user: Relation<User>;

  /** Many sales belong to one customer (M:1, optional). */
  @ManyToOne(() => Customer, (customer) => customer.sales, {
    nullable: true,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'customerId' })
  customer: Relation<Customer> | null;

  /** One sale has many sale items (1:M). Items are saved together with the sale. */
  @OneToMany(() => SaleItem, (item) => item.sale, { cascade: ['insert'] })
  items: Relation<SaleItem[]>;

  /** One utang sale has one utang record (1:1). */
  @OneToOne(() => Utang, (utang) => utang.sale)
  utang: Relation<Utang> | null;
}
