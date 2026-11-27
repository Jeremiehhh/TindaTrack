import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { Roles } from '../common/decorators/roles.decorator.js';
import { Role } from '../common/enums/role.enum.js';
import { CustomersService } from './customers.service.js';
import { CreateCustomerDto } from './dto/create-customer.dto.js';
import { QueryCustomerDto } from './dto/query-customer.dto.js';
import { UpdateCustomerDto } from './dto/update-customer.dto.js';

/** /api/v1/customers - store customers (for utang and SMS reminders). */
@Controller('customers')
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  /** GET /api/v1/customers?page=&limit=&search= */
  @Get()
  findAll(@Query() query: QueryCustomerDto) {
    return this.customersService.findAll(query);
  }

  /** GET /api/v1/customers/:id */
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.customersService.findOne(id);
  }

  /** GET /api/v1/customers/:id/utang - debts of one customer */
  @Get(':id/utang')
  findUtang(@Param('id', ParseIntPipe) id: number) {
    return this.customersService.findUtang(id);
  }

  /** POST /api/v1/customers -> 201 Created */
  @Post()
  create(@Body() dto: CreateCustomerDto) {
    return this.customersService.create(dto);
  }

  /** PATCH /api/v1/customers/:id */
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCustomerDto,
  ) {
    return this.customersService.update(id, dto);
  }

  /** DELETE /api/v1/customers/:id (Owner only) -> 204 No Content */
  @Roles(Role.Owner)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.customersService.remove(id);
  }
}
