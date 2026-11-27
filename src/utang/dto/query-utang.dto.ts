import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsPositive } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';
import { UtangStatus } from '../../common/enums/utang-status.enum.js';

/** Query string of GET /api/v1/utang?status=Unpaid&customerId=1 */
export class QueryUtangDto extends PaginationQueryDto {
  @IsOptional()
  @IsEnum(UtangStatus, { message: 'Status must be Unpaid or Paid.' })
  status?: UtangStatus;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  customerId?: number;
}
