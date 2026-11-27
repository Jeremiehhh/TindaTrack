import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SaleItem } from '../sales/entities/sale-item.entity.js';
import { Sale } from '../sales/entities/sale.entity.js';
import { ReportsController } from './reports.controller.js';
import { ReportsService } from './reports.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Sale, SaleItem])],
  controllers: [ReportsController],
  providers: [ReportsService],
})
export class ReportsModule {}
