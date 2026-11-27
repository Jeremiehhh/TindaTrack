import {
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

/** Body of POST /api/v1/products */
export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  productName: string;

  /** Selling price per piece. DECIMAL(8,2) -> max 999,999.99 */
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @Max(999999.99)
  price: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  stockQty?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  reorderLevel?: number;
}
