import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { QueryUtangDto } from './dto/query-utang.dto.js';
import { UpdateUtangDto } from './dto/update-utang.dto.js';
import { UtangService } from './utang.service.js';

/**
 * /api/v1/utang - customer debts. Utang records are created automatically
 * when a sale is saved with paymentType "Utang".
 */
@Controller('utang')
export class UtangController {
  constructor(private readonly utangService: UtangService) {}

  /** GET /api/v1/utang?status=Unpaid|Paid&customerId= */
  @Get()
  findAll(@Query() query: QueryUtangDto) {
    return this.utangService.findAll(query);
  }

  /** GET /api/v1/utang/:id */
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.utangService.findOne(id);
  }

  /** PATCH /api/v1/utang/:id - record a payment */
  @Patch(':id')
  recordPayment(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateUtangDto,
  ) {
    return this.utangService.recordPayment(id, dto);
  }

  /** POST /api/v1/utang/:id/reminders - send an SMS reminder */
  @Post(':id/reminders')
  @HttpCode(HttpStatus.OK)
  sendReminder(@Param('id', ParseIntPipe) id: number) {
    return this.utangService.sendReminder(id);
  }
}
