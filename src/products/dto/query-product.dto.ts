import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';

/** Query string of GET /api/v1/products?page=1&limit=10&lowStock=true */
export class QueryProductDto extends PaginationQueryDto {
  /** true = only products at or below their reorder level. */
  @IsOptional()
  @Transform(({ value }) =>
    value === 'true' ? true : value === 'false' ? false : value,
  )
  @IsBoolean({ message: 'lowStock must be true or false' })
  lowStock?: boolean;
}
