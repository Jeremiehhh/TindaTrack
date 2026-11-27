import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';
import { QueryFailedError } from 'typeorm';

/** The error body every endpoint returns (format designed in Lab 05). */
export interface ErrorResponse {
  success: false;
  statusCode: number;
  message: string;
  errors: string[];
  timestamp: string;
}

/**
 * Catches every error thrown in the app and turns it into one consistent
 * JSON format:
 * {"success": false, "statusCode": 404, "message": "Product not found.",
 *  "errors": ["No product exists with ID 999."], "timestamp": "..."}
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();
    const { statusCode, message, errors } = this.describe(exception);

    const body: ErrorResponse = {
      success: false,
      statusCode,
      message,
      errors,
      timestamp: new Date().toISOString(),
    };
    response.status(statusCode).json(body);
  }

  private describe(exception: unknown): {
    statusCode: number;
    message: string;
    errors: string[];
  } {
    // 1. Errors thrown on purpose by controllers, services, guards and pipes.
    if (exception instanceof HttpException) {
      const statusCode = exception.getStatus();
      const res = exception.getResponse();

      if (typeof res === 'string') {
        return { statusCode, message: res, errors: [] };
      }

      const { message, errors } = res as {
        message?: string | string[];
        errors?: string[];
      };
      if (Array.isArray(message)) {
        return { statusCode, message: 'Validation failed.', errors: message };
      }
      return {
        statusCode,
        message: message ?? exception.message,
        errors: errors ?? [],
      };
    }

    // 2. Database errors (constraint violations) from MySQL.
    if (exception instanceof QueryFailedError) {
      const driverError = exception.driverError as { code?: string };
      switch (driverError?.code) {
        case 'ER_DUP_ENTRY':
          return {
            statusCode: HttpStatus.CONFLICT,
            message: 'Record already exists.',
            errors: ['A record with the same unique value is already saved.'],
          };
        case 'ER_ROW_IS_REFERENCED':
        case 'ER_ROW_IS_REFERENCED_2':
          return {
            statusCode: HttpStatus.CONFLICT,
            message: 'Record is in use.',
            errors: [
              'This record is linked to other records and cannot be deleted.',
            ],
          };
        case 'ER_NO_REFERENCED_ROW':
        case 'ER_NO_REFERENCED_ROW_2':
          return {
            statusCode: HttpStatus.BAD_REQUEST,
            message: 'Related record not found.',
            errors: ['A referenced record does not exist.'],
          };
        case 'ER_CHECK_CONSTRAINT_VIOLATED': // MySQL
        case 'ER_CONSTRAINT_FAILED': // MariaDB
          return {
            statusCode: HttpStatus.BAD_REQUEST,
            message: 'Invalid data.',
            errors: ['A value breaks a database rule (CHECK constraint).'],
          };
      }
    }

    // 3. Anything unexpected: log it, but do not leak details to the client.
    this.logger.error(exception);
    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'Internal server error.',
      errors: ['Something went wrong. Please try again.'],
    };
  }
}
