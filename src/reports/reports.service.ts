import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  addDays,
  isRealDate,
  todayInManila,
} from '../common/utils/date.util.js';
import { Sale } from '../sales/entities/sale.entity.js';
import { SaleItem } from '../sales/entities/sale-item.entity.js';

interface Totals {
  totalSales: number;
  transactionCount: number;
  cashSales: number;
  utangSales: number;
}

/** Sales reports (Lab 03 feature: daily and monthly sales report). */
@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Sale)
    private readonly salesRepository: Repository<Sale>,
    @InjectRepository(SaleItem)
    private readonly saleItemsRepository: Repository<SaleItem>,
  ) {}

  async daily(date = todayInManila()) {
    if (!isRealDate(date)) {
      throw new BadRequestException({
        message: 'Invalid date.',
        errors: ['Use the format YYYY-MM-DD.'],
      });
    }
    const start = `${date} 00:00:00`;
    const end = `${addDays(date, 1)} 00:00:00`;

    return {
      date,
      ...(await this.totals(start, end)),
      topProducts: await this.topProducts(start, end),
    };
  }

  async monthly(month = todayInManila().slice(0, 7)) {
    const firstDay = `${month}-01`;
    const [year, mon] = month.split('-').map(Number);
    const nextMonth =
      mon === 12
        ? `${year + 1}-01-01`
        : `${year}-${String(mon + 1).padStart(2, '0')}-01`;
    const start = `${firstDay} 00:00:00`;
    const end = `${nextMonth} 00:00:00`;

    const perDay: { date: string; totalSales: string; count: string }[] =
      await this.salesRepository
        .createQueryBuilder('sale')
        .select("DATE_FORMAT(sale.saleDate, '%Y-%m-%d')", 'date')
        .addSelect('SUM(sale.totalAmount)', 'totalSales')
        .addSelect('COUNT(*)', 'count')
        .where('sale.saleDate >= :start AND sale.saleDate < :end', {
          start,
          end,
        })
        .groupBy('date')
        .orderBy('date', 'ASC')
        .getRawMany();

    return {
      month,
      ...(await this.totals(start, end)),
      dailyTotals: perDay.map((row) => ({
        date: row.date,
        totalSales: Number(row.totalSales),
        transactionCount: Number(row.count),
      })),
      topProducts: await this.topProducts(start, end),
    };
  }

  private async totals(start: string, end: string): Promise<Totals> {
    const row = await this.salesRepository
      .createQueryBuilder('sale')
      .select('COALESCE(SUM(sale.totalAmount), 0)', 'totalSales')
      .addSelect('COUNT(*)', 'transactionCount')
      .addSelect(
        "COALESCE(SUM(CASE WHEN sale.paymentType = 'Cash' THEN sale.totalAmount END), 0)",
        'cashSales',
      )
      .addSelect(
        "COALESCE(SUM(CASE WHEN sale.paymentType = 'Utang' THEN sale.totalAmount END), 0)",
        'utangSales',
      )
      .where('sale.saleDate >= :start AND sale.saleDate < :end', { start, end })
      .getRawOne<Record<keyof Totals, string>>();

    return {
      totalSales: Number(row?.totalSales ?? 0),
      transactionCount: Number(row?.transactionCount ?? 0),
      cashSales: Number(row?.cashSales ?? 0),
      utangSales: Number(row?.utangSales ?? 0),
    };
  }

  /** Best-selling products in the period (top 5 by quantity). */
  private async topProducts(start: string, end: string) {
    const rows: {
      productId: string;
      productName: string;
      quantitySold: string;
      revenue: string;
    }[] = await this.saleItemsRepository
      .createQueryBuilder('item')
      .innerJoin('item.sale', 'sale')
      .innerJoin('item.product', 'product')
      .select('product.productId', 'productId')
      .addSelect('product.productName', 'productName')
      .addSelect('SUM(item.quantity)', 'quantitySold')
      .addSelect('SUM(item.subtotal)', 'revenue')
      .where('sale.saleDate >= :start AND sale.saleDate < :end', { start, end })
      .groupBy('product.productId')
      .addGroupBy('product.productName')
      .orderBy('quantitySold', 'DESC')
      .limit(5)
      .getRawMany();

    return rows.map((row) => ({
      productId: Number(row.productId),
      productName: row.productName,
      quantitySold: Number(row.quantitySold),
      revenue: Number(row.revenue),
    }));
  }
}
