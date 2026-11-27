import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import { IS_PUBLIC_KEY } from '../../common/decorators/public.decorator.js';
import { UsersService } from '../../users/users.service.js';
import type {
  AuthUser,
  JwtPayload,
} from '../interfaces/auth-user.interface.js';

/**
 * Global guard: every request must send "Authorization: Bearer <token>"
 * unless the route is marked with @Public().
 * Returns 401 when the token is missing, invalid, or expired.
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: AuthUser }>();
    const token = this.extractToken(request);
    if (!token) throw this.unauthorized();

    let payload: JwtPayload;
    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(token);
    } catch {
      throw this.unauthorized();
    }

    // Make sure the account still exists (it may have been deleted after login).
    const user = await this.usersService.findById(payload.sub);
    if (!user) throw this.unauthorized();

    request.user = {
      userId: user.userId,
      username: user.username,
      fullName: user.fullName,
      role: user.role,
    };
    return true;
  }

  private extractToken(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }

  private unauthorized() {
    return new UnauthorizedException({
      message: 'Missing or invalid token.',
      errors: ['Please log in.'],
    });
  }
}
