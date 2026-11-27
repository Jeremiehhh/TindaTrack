import { Customer } from '../customers/entities/customer.entity.js';
import { Product } from '../products/entities/product.entity.js';
import { SaleItem } from '../sales/entities/sale-item.entity.js';
import { Sale } from '../sales/entities/sale.entity.js';
import { User } from '../users/entities/user.entity.js';
import { Utang } from '../utang/entities/utang.entity.js';

/** Every TypeORM entity (one per table in the Lab 04 design). */
export const entities = [User, Product, Customer, Sale, SaleItem, Utang];
