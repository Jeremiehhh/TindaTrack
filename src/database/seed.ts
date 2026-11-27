/**
 * Database seeder: creates demo accounts and sample data.
 *
 *   npm run seed         -> adds the data only when the database is empty
 *   npm run seed:fresh   -> DROPS all tables, recreates them, then seeds
 *
 * Account passwords are read from .env (SEED_OWNER_PASSWORD,
 * SEED_CASHIER_PASSWORD), so no password is written in the source code.
 */
import 'reflect-metadata';
import { existsSync } from 'node:fs';
import bcrypt from 'bcrypt';
import { DataSource } from 'typeorm';
import { Role } from '../common/enums/role.enum.js';
import { Customer } from '../customers/entities/customer.entity.js';
import { Product } from '../products/entities/product.entity.js';
import { User } from '../users/entities/user.entity.js';
import { SALT_ROUNDS } from '../users/users.service.js';
import { applyCheckConstraints } from './check-constraints.js';
import { entities } from './entities.js';

if (existsSync('.env')) process.loadEnvFile('.env');

const fresh = process.argv.includes('--fresh');

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing ${name} in .env (see .env.example).`);
  }
  return value;
}

const products: Partial<Product>[] = [
  {
    productName: 'Lucky Me Pancit Canton',
    price: 15,
    stockQty: 40,
    reorderLevel: 10,
  },
  { productName: 'Coke Mismo 300ml', price: 20, stockQty: 8, reorderLevel: 10 },
  {
    productName: 'Bear Brand Powdered Milk 33g',
    price: 14,
    stockQty: 30,
    reorderLevel: 10,
  },
  {
    productName: 'Nescafe 3in1 Original',
    price: 9,
    stockQty: 50,
    reorderLevel: 15,
  },
  {
    productName: 'Skyflakes Crackers',
    price: 8,
    stockQty: 36,
    reorderLevel: 12,
  },
  {
    productName: 'Argentina Corned Beef 150g',
    price: 42,
    stockQty: 12,
    reorderLevel: 5,
  },
  {
    productName: 'Safeguard Soap 60g',
    price: 30,
    stockQty: 4,
    reorderLevel: 5,
  },
  {
    productName: 'Surf Powder Detergent 65g',
    price: 12,
    stockQty: 25,
    reorderLevel: 10,
  },
  {
    productName: 'Kopiko Blanca Twin Pack',
    price: 16,
    stockQty: 20,
    reorderLevel: 8,
  },
  {
    productName: 'Datu Puti Vinegar 200ml',
    price: 18,
    stockQty: 15,
    reorderLevel: 5,
  },
];

const customers: Partial<Customer>[] = [
  { customerName: 'Aling Nena', phoneNumber: '09123456789' },
  { customerName: 'Mang Tonyo', phoneNumber: '09987654321' },
  { customerName: 'Ate Joy', phoneNumber: '09171234567' },
];

async function seed() {
  const dataSource = new DataSource({
    type: 'mysql',
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 3306),
    username: process.env.DB_USERNAME ?? 'root',
    password: process.env.DB_PASSWORD ?? '',
    database: process.env.DB_DATABASE ?? 'tindatrack_db',
    entities,
    timezone: '+08:00',
  });
  await dataSource.initialize();

  // Create (or with --fresh, drop and recreate) the tables from the entities.
  await dataSource.synchronize(fresh);
  await applyCheckConstraints(dataSource);

  const users = dataSource.getRepository(User);
  if (!fresh && (await users.count()) > 0) {
    console.log(
      'Database already has data. Use "npm run seed:fresh" to reset it.',
    );
    await dataSource.destroy();
    return;
  }

  await users.save([
    users.create({
      fullName: 'Store Owner',
      username: process.env.SEED_OWNER_USERNAME ?? 'owner',
      passwordHash: await bcrypt.hash(
        requireEnv('SEED_OWNER_PASSWORD'),
        SALT_ROUNDS,
      ),
      role: Role.Owner,
    }),
    users.create({
      fullName: 'Store Cashier',
      username: process.env.SEED_CASHIER_USERNAME ?? 'cashier',
      passwordHash: await bcrypt.hash(
        requireEnv('SEED_CASHIER_PASSWORD'),
        SALT_ROUNDS,
      ),
      role: Role.Cashier,
    }),
  ]);
  await dataSource.getRepository(Product).save(products);
  await dataSource.getRepository(Customer).save(customers);

  console.log(
    `Seeded 2 users, ${products.length} products, and ${customers.length} customers.`,
  );
  await dataSource.destroy();
}

seed().catch((error: unknown) => {
  console.error(
    'Seeding failed:',
    error instanceof Error ? error.message : error,
  );
  process.exit(1);
});
