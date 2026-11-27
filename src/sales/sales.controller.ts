import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import type { AuthUser } from '../auth/interfaces/auth-user.interface.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { Role } from '../common/enums/role.enum.js';
import { CreateSaleDto } from './dto/create-sale.dto.js';
import { QuerySaleDto } from './dto/query-sale.dto.js';
import { SalesService } from './sales.service.js';

/** /api/v1/sales - record sales and view sales history. */
@Controller('sales')
export class SalesController {
  constructor(private readonly salesService: SalesService) {}

  /** GET /api/v1/sales?date=YYYY-MM-DD&paymentType=Cash|Utang&customerId= */
  @Get()
  findAll(@Query() query: QuerySaleDto) {
    return this.salesService.findAll(query);
  }

  /** GET /api/v1/sales/:id - one sale with its items */
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.salesService.findOne(id);
  }

  /** GET /api/v1/sales/:id/items - the items inside one sale */
  @Get(':id/items')
  findItems(@Param('id', ParseIntPipe) id: number) {
    return this.salesService.findItems(id);
  }

  /** POST /api/v1/sales - record a sale (userId comes from the token) */
  @Post()
  create(@Body() dto: CreateSaleDto, @CurrentUser() user: AuthUser) {
    return this.salesService.create(dto, user);
  }

  /** DELETE /api/v1/sales/:id - void a sale and restore stock (Owner only) */
  @Roles(Role.Owner)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.salesService.remove(id);
  }
}
