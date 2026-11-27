import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcrypt';
import { CreateUserDto } from '../users/dto/create-user.dto.js';
import { UsersService } from '../users/users.service.js';
import { LoginDto } from './dto/login.dto.js';
import type { JwtPayload } from './interfaces/auth-user.interface.js';

/**
 * Used when the username does not exist, so the response time is about the
 * same as a wrong password (attackers cannot guess which usernames exist).
 */
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 10);

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  /** Checks the username and password, then returns a signed JWT. */
  async login(dto: LoginDto) {
    const user = await this.usersService.findByUsernameWithPassword(
      dto.username,
    );
    const passwordOk = await bcrypt.compare(
      dto.password,
      user?.passwordHash ?? DUMMY_HASH,
    );

    if (!user || !passwordOk) {
      throw new UnauthorizedException({
        message: 'Invalid username or password.',
        errors: ['Check your username and password and try again.'],
      });
    }

    const payload: JwtPayload = {
      sub: user.userId,
      username: user.username,
      role: user.role,
    };

    return {
      accessToken: await this.jwtService.signAsync(payload),
      tokenType: 'Bearer',
      expiresIn: this.config.get<string>('JWT_EXPIRES_IN', '1d'),
      user: {
        userId: user.userId,
        fullName: user.fullName,
        username: user.username,
        role: user.role,
      },
    };
  }

  /** Owner creates a new staff account. */
  register(dto: CreateUserDto) {
    return this.usersService.create(dto);
  }

  /** Returns the account of the logged-in user. */
  profile(userId: number) {
    return this.usersService.findOne(userId);
  }
}
