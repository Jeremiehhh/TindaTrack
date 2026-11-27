import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

/** ?page=1&limit=10 - optional paging for list endpoints. */
export class PaginationQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;
}

/** Converts page/limit into TypeORM skip/take. No paging when limit is not sent. */
export function toSkipTake(query: PaginationQueryDto) {
  if (!query.limit) return {};
  const page = query.page ?? 1;
  return { skip: (page - 1) * query.limit, take: query.limit };
}
