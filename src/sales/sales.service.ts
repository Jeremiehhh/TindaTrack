import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, In, Repository } from 'typeorm';
import type { AuthUser } from '../auth/interfaces/auth-user.interface.js';
import { toSkipTake } from '../common/dto/pagination-query.dto.js';
import { PaymentType } from '../common/enums/payment-type.enum.js';
import { UtangStatus } from '../common/enums/utang-status.enum.js';
import {
  addDays,
  isRealDate,
  todayInManila,
} from '../common/utils/date.util.js';
import { Customer } from '../customers/entities/customer.entity.js';
import { NotificationsService } from '../notifications/notifications.service.js';
import { Product } from '../products/entities/product.entity.js';
import { Utang } from '../utang/entities/utang.entity.js';
import { CreateSaleDto } from './dto/create-sale.dto.js';
import { QuerySaleDto } from './dto/query-sale.dto.js';
import { SaleItem } from './entities/sale-item.entity.js';
import { Sale } from './entities/sale.entity.js';

/** Works in centavos so 0.1 + 0.2 style rounding errors cannot happen. */
const toCents = (amount: number) => Math.round(amount * 100);
const fromCents = (cents: number) => cents / 100;

@Injectable()
export class SalesService {
  constructor(
    @InjectRepository(Sale)
    private readonly salesRepository: Repository<Sale>,
    @InjectRepository(SaleItem)
    private readonly saleItemsRepository: Repository<SaleItem>,
    @InjectDataSource()
    private readonly dataSource: DataSource,
    private readonly notifications: NotificationsService,
  ) {}

  findAll(query: QuerySaleDto): Promise<Sale[]> {
    const qb = this.salesRepository
      .createQueryBuilder('sale')
      .orderBy('sale.saleDate', 'DESC')
      .addOrderBy('sale.saleId', 'DESC');

    if (query.date) {
      if (!isRealDate(query.date)) throw this.invalidDate();
      // Sales from 00:00 of that day up to (not including) 00:00 of the next day.
      qb.andWhere('sale.saleDate >= :start AND sale.saleDate < :end', {
        start: `${query.date} 00:00:00`,
        end: `${addDays(query.date, 1)} 00:00:00`,
      });
    }
    if (query.paymentType) {
      qb.andWhere('sale.paymentType = :paymentType', {
        paymentType: query.paymentType,
      });
    }
    if (query.customerId) {
      qb.andWhere('sale.customerId = :customerId', {
        customerId: query.customerId,
      });
    }

    const { skip, take } = toSkipTake(query);
    if (take) qb.skip(skip).take(take);

    return qb.getMany();
  }

  /** One sale with its items and utang record (if any). */
  async findOne(saleId: number): Promise<Sale> {
    const sale = await this.salesRepository.findOne({
      where: { saleId },
      relations: { items: true, utang: true },
      order: { items: { saleItemId: 'ASC' } },
    });
    if (!sale) throw this.saleNotFound(saleId);
    return sale;
  }

  /** GET /sales/:id/items - the products inside one sale. */
  async findItems(saleId: number): Promise<SaleItem[]> {
    const exists = await this.salesRepository.existsBy({ saleId });
    if (!exists) throw this.saleNotFound(saleId);
    return this.saleItemsRepository.find({
      where: { saleId },
      order: { saleItemId: 'ASC' },
    });
  }

  /**
   * Records a sale. Everything runs in ONE database transaction, so if any
   * step fails (e.g. not enough stock) nothing is saved:
   *  1. check the customer (needed for utang)
   *  2. lock the products and check the stock
   *  3. compute subtotals and the total from the current prices
   *  4. lower the stock of every product
   *  5. save the sale and its items
   *  6. save an utang record when paymentType is Utang
   */
  async create(dto: CreateSaleDto, user: AuthUser): Promise<Sale> {
    if (dto.paymentType === PaymentType.Utang) {
      this.validateDueDate(dto.dueDate!);
    }

    const { saleId, lowStock } = await this.dataSource.transaction(
      async (manager) => {
        if (dto.customerId) {
          await this.ensureCustomerExists(manager, dto.customerId);
        }

        // Same product listed twice -> add the quantities together.
        const quantities = new Map<number, number>();
        for (const item of dto.items) {
          quantities.set(
            item.productId,
            (quantities.get(item.productId) ?? 0) + item.quantity,
          );
        }

        const products = await this.lockProducts(manager, [
          ...quantities.keys(),
        ]);
        this.ensureEnoughStock(products, quantities);

        // Build the sale items and the total (prices come from the database).
        let totalCents = 0;
        const items = products.map((product) => {
          const quantity = quantities.get(product.productId)!;
          const subtotalCents = toCents(product.price) * quantity;
          totalCents += subtotalCents;
          product.stockQty -= quantity;
          return manager.create(SaleItem, {
            productId: product.productId,
            quantity,
            unitPrice: product.price,
            subtotal: fromCents(subtotalCents),
          });
        });

        await manager.save(Product, products);

        const sale = await manager.save(
          Sale,
          manager.create(Sale, {
            userId: user.userId,
            customerId: dto.customerId ?? null,
            paymentType: dto.paymentType,
            totalAmount: fromCents(totalCents),
            items,
          }),
        );

        if (dto.paymentType === PaymentType.Utang) {
          await manager.save(
            Utang,
            manager.create(Utang, {
              customerId: dto.customerId!,
              saleId: sale.saleId,
              amountDue: fromCents(totalCents),
              amountPaid: 0,
              dueDate: dto.dueDate!,
              status: UtangStatus.Unpaid,
            }),
          );
        }

        return {
          saleId: sale.saleId,
          lowStock: products.filter((p) => p.stockQty <= p.reorderLevel),
        };
      },
    );

    // Outside the transaction: alert the owner about items to restock.
    this.notifications.sendLowStockAlert(lowStock);
    return this.findOne(saleId);
  }

  /**
   * Voids (deletes) a sale and puts the sold pieces back into stock.
   * Its items and utang record are deleted with it (ON DELETE CASCADE).
   */
  async remove(saleId: number): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      const sale = await manager.findOne(Sale, {
        where: { saleId },
        relations: { items: true, utang: true },
      });
      if (!sale) throw this.saleNotFound(saleId);

      if (sale.utang && sale.utang.amountPaid > 0) {
        throw new ConflictException({
          message: 'Sale cannot be voided.',
          errors: [
            'The customer already paid part of the utang for this sale.',
          ],
        });
      }

      for (const item of sale.items) {
        await manager.increment(
          Product,
          { productId: item.productId },
          'stockQty',
          item.quantity,
        );
      }
      await manager.delete(Sale, { saleId });
    });
  }

  private async ensureCustomerExists(
    manager: EntityManager,
    customerId: number,
  ) {
    const exists = await manager.existsBy(Customer, { customerId });
    if (!exists) {
      throw new NotFoundException({
        message: 'Customer not found.',
        errors: [`No customer exists with ID ${customerId}.`],
      });
    }
  }

  /** Reads the products with a row lock so two cashiers cannot oversell. */
  private async lockProducts(manager: EntityManager, productIds: number[]) {
    const products = await manager.find(Product, {
      where: { productId: In(productIds) },
      order: { productId: 'ASC' },
      lock: { mode: 'pessimistic_write' },
    });
    const found = new Set(products.map((p) => p.productId));
    const missing = productIds.filter((id) => !found.has(id));
    if (missing.length > 0) {
      throw new NotFoundException({
        message: 'Product not found.',
        errors: missing.map((id) => `No product exists with ID ${id}.`),
      });
    }
    return products;
  }

  private ensureEnoughStock(
    products: Product[],
    quantities: Map<number, number>,
  ) {
    const problems = products
      .filter((p) => p.stockQty < quantities.get(p.productId)!)
      .map((p) => `${p.productName} has only ${p.stockQty} pieces left.`);
    if (problems.length > 0) {
      throw new ConflictException({
        message: 'Not enough stock.',
        errors: problems,
      });
    }
  }

  private validateDueDate(dueDate: string) {
    if (!isRealDate(dueDate)) throw this.invalidDate();
    if (dueDate < todayInManila()) {
      throw new BadRequestException({
        message: 'Invalid due date.',
        errors: ['dueDate cannot be in the past.'],
      });
    }
  }

  private invalidDate() {
    return new BadRequestException({
      message: 'Invalid date.',
      errors: ['Use the format YYYY-MM-DD.'],
    });
  }

  private saleNotFound(saleId: number) {
    return new NotFoundException({
      message: 'Sale not found.',
      errors: [`No sale exists with ID ${saleId}.`],
    });
  }
}
