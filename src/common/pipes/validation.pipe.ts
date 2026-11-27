import { BadRequestException, ValidationPipe } from '@nestjs/common';
import type { ValidationError } from 'class-validator';

/** Collects every constraint message, including nested objects/arrays. */
function flatten(errors: ValidationError[], parent = ''): string[] {
  return errors.flatMap((error) => {
    const path = parent ? `${parent}.${error.property}` : error.property;
    const own = Object.values(error.constraints ?? {});
    const nested = flatten(error.children ?? [], path);
    return [...own, ...nested];
  });
}

/**
 * Global input validation for every request body and query string.
 * - whitelist: strips properties that are not in the DTO
 * - forbidNonWhitelisted: rejects requests that send unknown properties
 * - transform: converts payloads into DTO class instances (and "5" -> 5)
 */
export function createValidationPipe() {
  return new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    exceptionFactory: (errors) =>
      new BadRequestException({
        message: 'Validation failed.',
        errors: flatten(errors),
      }),
  });
}
