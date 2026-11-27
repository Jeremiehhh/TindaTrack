import { ConfigService } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { entities } from '../database/entities.js';

/**
 * Builds the TypeORM connection options from environment variables.
 * All values come from .env so no credentials are hard-coded in the source.
 */
export function databaseConfig(config: ConfigService): TypeOrmModuleOptions {
  return {
    type: 'mysql',
    host: config.get<string>('DB_HOST', 'localhost'),
    port: Number(config.get<string>('DB_PORT', '3306')),
    username: config.get<string>('DB_USERNAME', 'root'),
    password: config.get<string>('DB_PASSWORD', ''),
    database: config.get<string>('DB_DATABASE', 'tindatrack_db'),
    // One entity class per table (see src/database/entities.ts).
    entities,
    // Auto-create/update tables from entities. Use only in development.
    synchronize: config.get<string>('DB_SYNC', 'false') === 'true',
    timezone: '+08:00',
    dateStrings: ['DATE'],
  };
}
