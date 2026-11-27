import { IsOptional, IsString, MaxLength } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';

/** Query string of GET /api/v1/customers?page=1&limit=10&search=nena */
export class QueryCustomerDto extends PaginationQueryDto {
  /** Part of the customer's name. */
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;
}
