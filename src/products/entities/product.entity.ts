import {
  Column,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { DecimalTransformer } from '../../common/transformers/decimal.transformer.js';
import { SaleItem } from '../../sales/entities/sale-item.entity.js';

/** Table 2 (Lab 04): items the store sells, with price and stock. */
// CHECK rules for this table: see src/database/check-constraints.ts
@Entity('products')
export class Product {
  @PrimaryGeneratedColumn({ type: 'int' })
  productId: number;

  @Column({ type: 'varchar', length: 100, unique: true })
  productName: string;

  @Column({
    type: 'decimal',
    precision: 8,
    scale: 2,
    transformer: DecimalTransformer,
  })
  price: number;

  @Column({ type: 'int', default: 0 })
  stockQty: number;

  /** When stockQty reaches this number the product is "low stock". */
  @Column({ type: 'int', default: 5 })
  reorderLevel: number;

  /** One product appears in many sale items (1:M). */
  @OneToMany(() => SaleItem, (item) => item.product)
  saleItems: Relation<SaleItem[]>;
}
