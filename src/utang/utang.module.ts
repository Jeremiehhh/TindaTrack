import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationsModule } from '../notifications/notifications.module.js';
import { Utang } from './entities/utang.entity.js';
import { UtangController } from './utang.controller.js';
import { UtangService } from './utang.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Utang]), NotificationsModule],
  controllers: [UtangController],
  providers: [UtangService],
})
export class UtangModule {}
