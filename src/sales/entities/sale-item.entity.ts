import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { DecimalTransformer } from '../../common/transformers/decimal.transformer.js';
import { Product } from '../../products/entities/product.entity.js';
import { Sale } from './sale.entity.js';

/**
 * Table 5 (Lab 04): each product sold inside a sale.
 * This table resolves the many-to-many (M:N) between Sale and Product.
 */
// CHECK rules for this table: see src/database/check-constraints.ts
@Entity('sale_items')
export class SaleItem {
  @PrimaryGeneratedColumn({ type: 'int' })
  saleItemId: number;

  /** FK -> sales.saleId */
  @Column({ type: 'int' })
  saleId: number;

  /** FK -> products.productId */
  @Column({ type: 'int' })
  productId: number;

  @Column({ type: 'int' })
  quantity: number;

  /** Price per piece at the time of sale (kept even if the product price changes later). */
  @Column({
    type: 'decimal',
    precision: 8,
    scale: 2,
    transformer: DecimalTransformer,
  })
  unitPrice: number;

  /** quantity x unitPrice */
  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    transformer: DecimalTransformer,
  })
  subtotal: number;

  /** Many items belong to one sale (M:1). Deleting a sale deletes its items. */
  @ManyToOne(() => Sale, (sale) => sale.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'saleId' })
  sale: Relation<Sale>;

  /** Many items point to one product (M:1). A sold product cannot be deleted. */
  @ManyToOne(() => Product, (product) => product.saleItems, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'productId' })
  product: Relation<Product>;
}
