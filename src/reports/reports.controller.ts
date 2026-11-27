import { Controller, Get, Query } from '@nestjs/common';
import { Roles } from '../common/decorators/roles.decorator.js';
import { Role } from '../common/enums/role.enum.js';
import {
  DailyReportQueryDto,
  MonthlyReportQueryDto,
} from './dto/report-query.dto.js';
import { ReportsService } from './reports.service.js';

/** /api/v1/reports - sales reports for the store owner. */
@Controller('reports')
@Roles(Role.Owner)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  /** GET /api/v1/reports/daily?date=YYYY-MM-DD */
  @Get('daily')
  daily(@Query() query: DailyReportQueryDto) {
    return this.reportsService.daily(query.date);
  }

  /** GET /api/v1/reports/monthly?month=YYYY-MM */
  @Get('monthly')
  monthly(@Query() query: MonthlyReportQueryDto) {
    return this.reportsService.monthly(query.month);
  }
}
