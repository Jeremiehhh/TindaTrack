import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsPositive,
  Matches,
} from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';
import { PaymentType } from '../../common/enums/payment-type.enum.js';

/** Query string of GET /api/v1/sales?date=2026-10-24&paymentType=Cash */
export class QuerySaleDto extends PaginationQueryDto {
  /** Shows the sales of one day. */
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Use the format YYYY-MM-DD.' })
  date?: string;

  @IsOptional()
  @IsEnum(PaymentType, { message: 'paymentType must be Cash or Utang' })
  paymentType?: PaymentType;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  customerId?: number;
}
