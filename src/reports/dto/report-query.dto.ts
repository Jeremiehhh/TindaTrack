import { IsOptional, Matches } from 'class-validator';

/** GET /api/v1/reports/daily?date=2026-10-24 (default: today) */
export class DailyReportQueryDto {
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Use the format YYYY-MM-DD.' })
  date?: string;
}

/** GET /api/v1/reports/monthly?month=2026-10 (default: this month) */
export class MonthlyReportQueryDto {
  @IsOptional()
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, { message: 'Use the format YYYY-MM.' })
  month?: string;
}
