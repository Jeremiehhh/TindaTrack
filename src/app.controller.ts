import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service.js';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  /** GET /api/v1 - health check to confirm the API is running. */
  @Get()
  getStatus() {
    return this.appService.getStatus();
  }
}
