import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { databaseConfig } from './config/database.config.js';
import { CheckConstraintsService } from './database/check-constraints.js';
import { HttpExceptionFilter } from './common/filters/http-exception.filter.js';
import { createValidationPipe } from './common/pipes/validation.pipe.js';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { ProductsModule } from './products/products.module.js';
import { CustomersModule } from './customers/customers.module.js';
import { SalesModule } from './sales/sales.module.js';
import { UtangModule } from './utang/utang.module.js';
import { ReportsModule } from './reports/reports.module.js';

@Module({
  imports: [
    // Loads variables from .env into process.env and ConfigService.
    ConfigModule.forRoot({ isGlobal: true }),
    // MySQL connection through TypeORM.
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: databaseConfig,
    }),
    AuthModule,
    UsersModule,
    ProductsModule,
    CustomersModule,
    SalesModule,
    UtangModule,
    ReportsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    CheckConstraintsService,
    // Validate every request body / query against its DTO.
    { provide: APP_PIPE, useFactory: createValidationPipe },
    // Return every error in the same JSON format (Lab 05).
    { provide: APP_FILTER, useClass: HttpExceptionFilter },
  ],
})
export class AppModule {}
