import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { DataSource } from 'typeorm';

/**
 * CHECK constraints from the Lab 04 data dictionary.
 *
 * TypeORM's MySQL driver ignores the @Check() decorator, so these rules
 * are added to the tables directly with ALTER TABLE. MySQL 8.0.16+ and
 * MariaDB 10.2+ both enforce CHECK constraints.
 */
export const CHECK_CONSTRAINTS = [
  {
    table: 'users',
    name: 'CHK_users_role',
    expression: "role IN ('Owner', 'Cashier')",
  },
  { table: 'products', name: 'CHK_products_price', expression: 'price > 0' },
  {
    table: 'products',
    name: 'CHK_products_stockQty',
    expression: 'stockQty >= 0',
  },
  {
    table: 'products',
    name: 'CHK_products_reorderLevel',
    expression: 'reorderLevel >= 0',
  },
  {
    table: 'sales',
    name: 'CHK_sales_paymentType',
    expression: "paymentType IN ('Cash', 'Utang')",
  },
  {
    table: 'sales',
    name: 'CHK_sales_totalAmount',
    expression: 'totalAmount >= 0',
  },
  {
    table: 'sale_items',
    name: 'CHK_sale_items_quantity',
    expression: 'quantity > 0',
  },
  { table: 'utang', name: 'CHK_utang_amountDue', expression: 'amountDue > 0' },
  {
    table: 'utang',
    name: 'CHK_utang_amountPaid',
    expression: 'amountPaid >= 0 AND amountPaid <= amountDue',
  },
  {
    table: 'utang',
    name: 'CHK_utang_status',
    expression: "status IN ('Unpaid', 'Paid')",
  },
];

/** Adds any CHECK constraint that does not exist yet. Safe to run many times. */
export async function applyCheckConstraints(
  dataSource: DataSource,
): Promise<number> {
  const existing: { name: string }[] = await dataSource.query(
    `SELECT CONSTRAINT_NAME AS name
       FROM information_schema.TABLE_CONSTRAINTS
      WHERE CONSTRAINT_SCHEMA = DATABASE() AND CONSTRAINT_TYPE = 'CHECK'`,
  );
  const existingNames = new Set(existing.map((row) => row.name));

  let added = 0;
  for (const check of CHECK_CONSTRAINTS) {
    if (existingNames.has(check.name)) continue;
    await dataSource.query(
      `ALTER TABLE \`${check.table}\` ADD CONSTRAINT \`${check.name}\` CHECK (${check.expression})`,
    );
    added++;
  }
  return added;
}

/** Runs once when the app starts (only when DB_SYNC=true creates the tables). */
@Injectable()
export class CheckConstraintsService implements OnApplicationBootstrap {
  private readonly logger = new Logger(CheckConstraintsService.name);

  constructor(private readonly dataSource: DataSource) {}

  async onApplicationBootstrap() {
    if (process.env.DB_SYNC !== 'true') return;
    const added = await applyCheckConstraints(this.dataSource);
    if (added > 0) this.logger.log(`Added ${added} CHECK constraint(s)`);
  }
}
