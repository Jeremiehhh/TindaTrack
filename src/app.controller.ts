import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service.js';
import { Public } from './common/decorators/public.decorator.js';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  /** GET /api/v1 - public health check to confirm the API is running. */
  @Public()
  @Get()
  getStatus() {
    return this.appService.getStatus();
  }
}
