import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsEnum,
  IsInt,
  IsPositive,
  Max,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { PaymentType } from '../../common/enums/payment-type.enum.js';

/** One line of the sale: which product and how many pieces. */
export class SaleItemInputDto {
  @IsInt()
  @IsPositive()
  productId: number;

  @IsInt()
  @IsPositive()
  @Max(10000)
  quantity: number;
}

/**
 * Body of POST /api/v1/sales
 * The userId is NOT sent: the server takes it from the login token.
 * Prices and totals are NOT sent: the server computes them from the products.
 */
export class CreateSaleDto {
  @IsEnum(PaymentType, { message: 'paymentType must be Cash or Utang' })
  paymentType: PaymentType;

  /** Required for Utang. Optional for Cash (walk-in customer). */
  @ValidateIf(
    (o: CreateSaleDto) =>
      o.paymentType === PaymentType.Utang || o.customerId !== undefined,
  )
  @IsInt({ message: 'customerId is required for an Utang sale' })
  @IsPositive()
  customerId?: number;

  /** Required for Utang: when the customer will pay (YYYY-MM-DD). */
  @ValidateIf((o: CreateSaleDto) => o.paymentType === PaymentType.Utang)
  @IsDateString(
    { strict: true },
    { message: 'dueDate is required for an Utang sale (YYYY-MM-DD)' },
  )
  dueDate?: string;

  @IsArray()
  @ArrayMinSize(1, { message: 'items must have at least one product' })
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => SaleItemInputDto)
  items: SaleItemInputDto[];
}
