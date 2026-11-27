import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { databaseConfig } from './config/database.config.js';
import { CheckConstraintsService } from './database/check-constraints.js';

@Module({
  imports: [
    // Loads variables from .env into process.env and ConfigService.
    ConfigModule.forRoot({ isGlobal: true }),
    // MySQL connection through TypeORM.
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: databaseConfig,
    }),
  ],
  controllers: [AppController],
  providers: [AppService, CheckConstraintsService],
})
export class AppModule {}
