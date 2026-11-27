import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { ROLES_KEY } from '../../common/decorators/roles.decorator.js';
import { Role } from '../../common/enums/role.enum.js';
import type { AuthUser } from '../interfaces/auth-user.interface.js';

/**
 * Global guard that runs after JwtAuthGuard (authorization).
 * Returns 403 when a logged-in user calls a route their role cannot use,
 * e.g. a Cashier trying to delete a product.
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles || requiredRoles.length === 0) return true;

    const { user } = context
      .switchToHttp()
      .getRequest<Request & { user?: AuthUser }>();
    if (user && requiredRoles.includes(user.role)) return true;

    throw new ForbiddenException({
      message: 'Not allowed.',
      errors: [`Only the ${requiredRoles.join(' or ')} can do this action.`],
    });
  }
}
